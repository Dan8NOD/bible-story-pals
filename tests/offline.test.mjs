// Offline checks for sw.js, run in Node with a stand-in browser (no Chromium needed):
// - every file the app loads at start is precached on install;
// - recorded clips are kept for offline play, even though <audio> asks for them with
//   Range requests that the server answers with 206 (which the Cache API refuses);
// - pieces of a kept clip are served offline as proper 206 answers.
// Run: node tests/offline.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, extname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p));
const SITE = 'https://dan.example/bible-story-pals/';

/* ---------------- a stand-in browser for the worker ---------------- */

// The site, answering Range requests the way GitHub Pages does.
let offline = false;
const served = [];
const TYPES = { '.mp3': 'audio/mpeg', '.json': 'application/json', '.js': 'text/javascript', '.html': 'text/html' };
async function fakeFetch(input) {
  const req = input instanceof Request ? input : new Request(input);
  served.push({ url: req.url, range: req.headers.get('range') });
  if (offline) throw new TypeError('Failed to fetch');
  let path = new URL(req.url).pathname.replace('/bible-story-pals/', '');
  if (path === '' || path.endsWith('/')) path += 'index.html';
  if (!existsSync(join(root, path))) return new Response('not found', { status: 404 });
  const body = read(path);
  const type = TYPES[extname(path)] || 'application/octet-stream';
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (m) {
    const start = Number(m[1]);
    const end = m[2] ? Math.min(Number(m[2]), body.length - 1) : body.length - 1;
    return new Response(body.subarray(start, end + 1), { status: 206, headers: { 'content-type': type, 'content-range': `bytes ${start}-${end}/${body.length}` } });
  }
  return new Response(body, { status: 200, headers: { 'content-type': type } });
}

// Cache Storage, refusing a 206 like the real one.
const stores = new Map();
const keyOf = (req, ignoreSearch) => {
  const u = new URL(req instanceof Request ? req.url : req, SITE);
  u.hash = '';
  if (ignoreSearch) u.search = '';
  return u.href;
};
function cache() {
  const entries = new Map();
  return {
    entries,
    async put(req, res) {
      if (res.status === 206) throw new TypeError('Partial response (status code 206) is unsupported');
      entries.set(keyOf(req), new Response(await res.arrayBuffer(), { status: res.status, headers: res.headers }));
    },
    async addAll(list) {
      for (const p of list) {
        const res = await fakeFetch(new URL(p, SITE).href);
        if (!res.ok) throw new TypeError(`addAll: ${p} answered ${res.status}`);
        await this.put(new URL(p, SITE).href, res);
      }
    },
    async match(req, { ignoreSearch = false } = {}) {
      const want = keyOf(req, ignoreSearch);
      for (const [k, res] of entries) if (keyOf(k, ignoreSearch) === want) return res.clone();
      return undefined;
    },
  };
}
const caches = {
  async open(name) { if (!stores.has(name)) stores.set(name, cache()); return stores.get(name); },
  async keys() { return [...stores.keys()]; },
  async delete(name) { return stores.delete(name); },
  async match(req, opts) {
    for (const c of stores.values()) { const hit = await c.match(req, opts); if (hit) return hit; }
    return undefined;
  },
};

const handlers = {};
const self = {
  addEventListener: (type, fn) => { handlers[type] = fn; },
  skipWaiting: async () => {},
  clients: { claim: async () => {} },
};
const swSource = read('sw.js').toString();
vm.runInNewContext(swSource, {
  self, caches, fetch: fakeFetch, location: new URL(SITE), URL, Request, Response, Headers, console,
});

async function lifecycle(type) {
  const waits = [];
  handlers[type]({ waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
}
// Sends a GET through the worker. Resolves with its answer, or rejects like a network error.
async function get(path, headers = {}) {
  let answer = null;
  handlers.fetch({ request: new Request(new URL(path, SITE).href, { headers }), respondWith: (p) => { answer = p; } });
  assert.ok(answer, `the worker left ${path} to the browser`);
  return answer;
}
const settle = () => new Promise((r) => setTimeout(r, 20));

/* ---------------- 1. precache ---------------- */

const FILES = vm.runInNewContext(`${swSource.match(/const FILES = (\[[\s\S]*?\]);/)[1]}`);
for (const f of FILES) if (f !== './') assert.ok(existsSync(join(root, f)), `sw.js precaches ${f}, which doesn't exist`);

// What the app loads at start: index.html's links, the module graph from js/main.js,
// the stylesheet's url()s, the manifest's icons and the clip list.
const needed = new Set(['index.html', 'manifest.webmanifest', 'audio/manifest.json']);
const html = read('index.html').toString();
for (const [, ref] of html.matchAll(/(?:href|src)="([^"#:]+)"/g)) needed.add(ref);
// These are URL paths compared with sw.js, so keep forward slashes on Windows.
// Only read()/existsSync() above convert them to native filesystem paths.
const walk = (file) => {
  if (needed.has(file) && file !== 'js/main.js') return;
  needed.add(file);
  const src = read(file).toString();
  for (const [, ref] of src.matchAll(/^import\s[^'"]*['"](\.\/[^'"]+)['"]/gm)) walk(posix.join(posix.dirname(file), ref));
};
walk('js/main.js');
for (const [, ref] of read('css/style.css').toString().matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) needed.add(posix.join('css', ref));
for (const icon of JSON.parse(read('manifest.webmanifest')).icons) needed.add(icon.src);
const missing = [...needed].filter((f) => !FILES.includes(f));
assert.deepEqual(missing, [], `sw.js doesn't precache ${missing.join(', ')}, so it isn't there offline`);

await lifecycle('install');
const version = [...stores.keys()][0];
assert.match(version, /^bsp-v\d+$/);
assert.equal(stores.get(version).entries.size, FILES.length, 'install keeps every listed file');
console.log(`✓ install precaches all ${FILES.length} files the app needs to start`);

// activate drops older caches
stores.set('bsp-v1', cache());
await lifecycle('activate');
assert.deepEqual([...stores.keys()], [version]);
console.log('✓ activate removes older caches');

/* ---------------- 2. recorded clips ---------------- */

const { clips } = JSON.parse(read('audio/manifest.json'));
const clipPath = `audio/en/${clips.en[0]}.mp3`;
const bytes = read(clipPath);
const size = bytes.length;
const clipUrl = new URL(clipPath, SITE).href;
assert.ok(size > 300, 'test clip is big enough to cut pieces from');

// Online, the player's first request: "bytes=0-".
served.length = 0;
let res = await get(clipPath, { range: 'bytes=0-' });
assert.equal(res.status, 206, 'a Range request gets a 206');
assert.equal(res.headers.get('content-range'), `bytes 0-${size - 1}/${size}`);
assert.ok(Buffer.from(await res.arrayBuffer()).equals(bytes), 'the 206 carries the whole clip');
assert.equal(served.length, 1);
assert.equal(served[0].range, null, 'the worker fetches the whole clip, not a piece the cache would refuse');
await settle();
const kept = await caches.match(clipUrl);
assert.ok(kept, 'the clip is kept for offline play');
assert.equal(kept.status, 200);
assert.ok(Buffer.from(await kept.arrayBuffer()).equals(bytes), 'the kept clip is whole');
console.log('✓ a clip the player asks for in pieces is kept whole');

// Offline: pieces come out of the kept copy.
offline = true;
served.length = 0;
res = await get(clipPath, { range: 'bytes=100-199' });
assert.equal(res.status, 206);
assert.equal(res.headers.get('content-range'), `bytes 100-199/${size}`);
assert.equal(res.headers.get('content-length'), '100');
assert.ok(Buffer.from(await res.arrayBuffer()).equals(bytes.subarray(100, 200)));

res = await get(clipPath, { range: 'bytes=-50' });
assert.equal(res.status, 206);
assert.equal(res.headers.get('content-range'), `bytes ${size - 50}-${size - 1}/${size}`);
assert.ok(Buffer.from(await res.arrayBuffer()).equals(bytes.subarray(size - 50)));

res = await get(clipPath, { range: `bytes=${size - 10}-${size + 500}` });
assert.equal(res.status, 206);
assert.equal(res.headers.get('content-range'), `bytes ${size - 10}-${size - 1}/${size}`);

res = await get(clipPath, { range: `bytes=${size}-` });
assert.equal(res.status, 416);
assert.equal(res.headers.get('content-range'), `bytes */${size}`);

res = await get(clipPath);
assert.equal(res.status, 200, 'no Range: the whole clip');
assert.ok(Buffer.from(await res.arrayBuffer()).equals(bytes));

res = await get(`${clipPath}?v=2`, { range: 'bytes=0-9' });
assert.equal(res.status, 206, 'a query string still finds the kept clip');
assert.equal(served.length, 0, 'offline pieces never touch the network');
console.log('✓ offline, the kept clip is served in the pieces the player asks for');

// A clip never played online can't be served offline: the request fails, so audio.js
// falls back to the device's voice.
const other = `audio/es/${clips.es[0]}.mp3`;
await assert.rejects(get(other, { range: 'bytes=0-' }));
console.log('✓ offline, a clip never heard before fails, for the device voice to take over');

// Back online, a missing clip passes the 404 through and keeps nothing.
offline = false;
res = await get('audio/en/0000000.mp3', { range: 'bytes=0-' });
assert.equal(res.status, 404);
await settle();
assert.equal(await caches.match(new URL('audio/en/0000000.mp3', SITE).href), undefined);
console.log('✓ a missing clip is not kept');

/* ---------------- 3. everything else ---------------- */

// A 206 for any other file is passed through, never handed to the cache.
const unhandled = [];
const onUnhandled = (e) => unhandled.push(e);
process.on('unhandledRejection', onUnhandled);
res = await get('privacy.html', { range: 'bytes=0-9' });
assert.equal(res.status, 206);
await settle();
assert.equal(await caches.match(new URL('privacy.html', SITE).href), undefined);
res = await get('support.html');
assert.equal(res.status, 200);
await settle();
assert.ok(await caches.match(new URL('support.html', SITE).href), 'a whole page from this site is kept');
process.off('unhandledRejection', onUnhandled);
assert.deepEqual(unhandled, [], 'no failed cache writes');
console.log('✓ only whole answers are cached, and no cache write fails');

// The app itself still starts offline.
offline = true;
res = await get('./');
assert.equal(res.status, 200);
res = await get('js/main.js?x=1');
assert.equal(res.status, 200);
console.log('All offline checks passed.');
