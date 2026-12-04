// Store screenshots from the real game, at the exact pixel sizes the stores ask for.
// Plays the game in headless Chromium (the same pages the iOS and Android apps load)
// and saves opaque PNGs under store/screenshots/<lang>/<size>/.
//
// Run: node tools/store-shots.mjs                    every size, English and Spanish
//      node tools/store-shots.mjs ipad-13 es         one size and/or one language
//      node tools/store-shots.mjs --play-shop        Google Play sets with padlocks too
//      node tools/store-shots.mjs 06-reward          one screen, in every size and language
//
// App Store sets: the page gets a stand-in for the iOS Unlocks plugin that owns
// nothing, so the maps show the same padlocks as the App Store build (guideline
// 2.3.2: screenshots should make clear what needs a purchase). The memory game is a
// paid story, so for that one screen the stand-in owns the Everything Pack.
// Google Play sets: no plugin, like the Android build on `main`, which sells nothing.
// Pass --play-shop once the Android build sells the stories (the free-to-play PR).
// No set shows a price (guideline 2.3.7).
//
// Known limits, left to Dan because they are layout decisions:
// - Short screens (both iPhone sets and play-phone) don't fit the home screen. On the
//   iPhones the Story Island map is about 1.75 times the screen height, so 01-map shows
//   only its first row, and 07-friendship-sea is scrolled so the header is off screen.
// - Headless Chromium reports env(safe-area-inset-*) as 0. A real iPhone in landscape
//   pulls the UI in from the sides and bottom, so the phone layout would be tighter.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

// Pixel size = CSS viewport x device scale. Each viewport is close to a real device's.
const SIZES = {
  'iphone-6.9': { w: 2868, h: 1320, dpr: 3, store: 'apple' }, // iPhone with Dynamic Island (large): 16/17 Pro Max
  'iphone-6.3': { w: 2622, h: 1206, dpr: 3, store: 'apple' }, // iPhone with Dynamic Island (medium): 16/17 Pro
  'ipad-13': { w: 2752, h: 2064, dpr: 2, store: 'apple' }, // iPad 13-inch (required: the app runs on iPad)
  'play-phone': { w: 1920, h: 1080, dpr: 2, store: 'play' }, // Google Play phone, 16:9
  'play-tablet': { w: 3840, h: 2160, dpr: 3, store: 'play' }, // Google Play 7- and 10-inch tablet, 16:9
};
const LANGS = ['en', 'es'];

const args = process.argv.slice(2);
const sizes = Object.keys(SIZES).filter((s) => !args.some((a) => a in SIZES) || args.includes(s));
const langs = LANGS.filter((l) => !args.some((a) => LANGS.includes(a)) || args.includes(l));
const playShop = args.includes('--play-shop');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', connection: 'close' });
    res.end(body);
  } catch {
    res.writeHead(404, { connection: 'close' }); res.end();
  }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

// Saved progress for a screen: settings, world on the map, stars already earned.
const state = (lang, extra = {}) => ({ lang, narration: true, sfx: true, stars: {}, world: 'island', owned: [], ...extra });
const STARS3 = { creation: true, noah: true, moses: true };
const EVERYTHING = ['com.dancruz.biblestorypals.bundle.everything'];

// Click the centre of the first element matching `sel` (by position, since items bob).
async function tapItem(page, sel) {
  const r = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const b = (el.querySelector('circle') || el).getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, sel);
  if (r) await page.mouse.click(r.x, r.y);
  return !!r;
}

// On a short phone the home screen scrolls; bring the whole map into view.
const showMap = (page) => page.evaluate(() => {
  const main = document.querySelector('main.home');
  const map = document.querySelector('.map');
  if (main && map) main.scrollTop = map.getBoundingClientRect().top + main.scrollTop - 8;
});

// The seven screens, in the order docs/app-store-listing.md gives for upload.
const SHOTS = [
  {
    name: '01-map', hash: '#/', state: (l) => state(l, { stars: STARS3 }),
    ready: async (page) => { await page.waitForSelector('.stop'); await page.waitForTimeout(1200); },
  },
  {
    name: '02-both-languages', hash: '#/story/creation/3', state: () => state('both', { stars: STARS3 }),
    ready: async (page) => { await page.waitForSelector('.caption .line'); await page.waitForTimeout(1500); },
  },
  {
    name: '03-noah-game', hash: '#/play/noah', state: (l) => state(l, { stars: STARS3 }),
    ready: async (page) => {
      await page.waitForSelector('.stage-svg .item');
      await page.waitForTimeout(800);
      for (let i = 0; i < 2; i++) { await tapItem(page, '.item:not(.gone)'); await page.waitForTimeout(900); }
      await page.waitForTimeout(600);
    },
  },
  {
    name: '04-moses-game', hash: '#/play/moses', state: (l) => state(l, { stars: STARS3 }),
    ready: async (page) => {
      await page.waitForSelector('#basket');
      await page.waitForTimeout(1500);
      // Steer the basket toward the next lily, the way a child would.
      for (let i = 0; i < 4; i++) {
        const t = await page.evaluate(() => {
          const svg = document.querySelector('.stage-svg');
          const lilies = [...svg.querySelectorAll('[data-kind=lily]')].map((g) => g.getBoundingClientRect()).filter((r) => r.y > 0);
          const b = svg.querySelector('#basket').getBoundingClientRect();
          lilies.sort((a, c) => c.y - a.y);
          const next = lilies.find((r) => r.y < b.y + 10);
          return next ? { x: next.x + next.width / 2, y: b.y + b.height / 2 } : null;
        });
        if (t) { await page.mouse.move(t.x, t.y); await page.mouse.down(); await page.mouse.up(); }
        await page.waitForTimeout(450);
      }
    },
  },
  {
    name: '05-memory-match', hash: '#/play/baptism', owned: EVERYTHING, state: (l) => state(l, { stars: STARS3 }),
    ready: async (page) => {
      await page.waitForSelector('.stage-svg .item');
      await page.waitForTimeout(900);
      // One pair found, then one more card turned over.
      const pair = await page.evaluate(() => {
        const items = [...document.querySelectorAll('.stage-svg .item')];
        const key = items[0].dataset.key;
        const same = items.filter((e) => e.dataset.key === key).map((e) => +e.dataset.i);
        const other = items.find((e) => e.dataset.key !== key);
        return { same, other: +other.dataset.i };
      });
      const tap = async (i) => {
        const r = await page.evaluate((n) => document.querySelector(`.stage-svg .item[data-i="${n}"]`).getBoundingClientRect().toJSON(), i);
        await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
      };
      await tap(pair.same[0]); await page.waitForTimeout(700);
      await tap(pair.same[1]); await page.waitForTimeout(2600);
      await tap(pair.other); await page.waitForTimeout(900);
    },
  },
  {
    name: '06-reward', hash: '#/yay/noah', state: (l) => state(l, { stars: { creation: true } }),
    ready: async (page) => {
      await page.waitForSelector('.reward .big-star');
      await page.waitForTimeout(1300);
      // The confetti falls at random; freeze it and hide only the pieces that land on
      // the words or the buttons, so the text reads cleanly in every size.
      await page.evaluate(() => {
        document.getAnimations().forEach((a) => a.pause());
        const keep = [...document.querySelectorAll('.reward h2, .reward p, .reward .row')].map((e) => e.getBoundingClientRect());
        const hit = (a, b) => a.left < b.right + 6 && a.right > b.left - 6 && a.top < b.bottom + 6 && a.bottom > b.top - 6;
        document.querySelectorAll('.confetti i').forEach((c) => {
          const r = c.getBoundingClientRect();
          if (keep.some((k) => hit(r, k))) c.style.visibility = 'hidden';
        });
      });
    },
  },
  {
    // With padlocks (App Store, --play-shop) The Big Catch is locked, so it can't have
    // stars: only the three free stories do (FREE_STORIES in js/unlocks.js).
    name: '07-friendship-sea', hash: '#/',
    state: (l, shop) => state(l, { world: 'sea', stars: shop ? STARS3 : { ...STARS3, bigcatch: true } }),
    ready: async (page) => { await page.waitForSelector('.map.sea .stop'); await page.waitForTimeout(1200); await showMap(page); await page.waitForTimeout(300); },
  },
];

const shots = SHOTS.filter((s) => !args.some((a) => SHOTS.some((x) => x.name === a)) || args.includes(s.name));

// A stand-in for the native Unlocks plugin, as tests/unlocks.test.mjs uses: reports `owned`.
function fakeShop(owned) {
  window.Capacitor = {
    isNativePlatform: () => true,
    PluginHeaders: [{ name: 'Unlocks', methods: ['status', 'products', 'buy', 'restore'].map((name) => ({ name, rtype: 'promise' })) }],
    nativePromise: async (plugin, method) => {
      if (plugin !== 'Unlocks') return {};
      if (method === 'products') return { prices: {} };
      return { owned };
    },
  };
}

const browser = await chromium.launch();
let made = 0;
for (const lang of langs) {
  for (const size of sizes) {
    const { w, h, dpr, store } = SIZES[size];
    if (w % dpr || h % dpr) throw new Error(`${size}: ${w}x${h} is not a whole viewport at ${dpr}x`);
    const shop = store === 'apple' || playShop;
    const dir = join(root, 'store', 'screenshots', lang, size);
    await mkdir(dir, { recursive: true });
    for (const shot of shots) {
      const context = await browser.newContext({
        viewport: { width: w / dpr, height: h / dpr }, deviceScaleFactor: dpr,
        locale: lang === 'es' ? 'es-MX' : 'en-US',
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      await page.addInitScript((s) => {
        try {
          if (!sessionStorage.getItem('shot')) { localStorage.setItem('bsp:v1', s); sessionStorage.setItem('shot', '1'); }
        } catch { /* ignore */ }
      }, JSON.stringify(shot.state(lang, shop)));
      if (shop) await page.addInitScript(fakeShop, shot.owned || []);
      await page.goto(base + shot.hash);
      await page.evaluate(() => document.fonts.ready);
      await shot.ready(page);
      await page.screenshot({ path: join(dir, `${shot.name}.png`) });
      if (errors.length) throw new Error(`${lang}/${size}/${shot.name}: ${errors.join(' | ')}`);
      made++;
      await context.close();
    }
    console.log(`✓ ${lang} ${size}: ${shots.length} screenshots at ${w}x${h}${shop ? ' (store padlocks)' : ''}`);
  }
}
await browser.close();
server.close();
console.log(`${made} files in store/screenshots/`);
