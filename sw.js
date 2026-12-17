// Offline support: cache the whole (tiny) app on install, serve cache-first.
const VERSION = 'bsp-v17';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'fonts/baloo2-latin.woff2',
  'js/main.js', 'js/art.js', 'js/audio.js', 'js/games.js', 'js/i18n.js', 'js/store.js', 'js/stories.js', 'js/config.js', 'js/phrases.js', 'js/unlocks.js', 'js/prayers.js',
  'audio/manifest.json', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png', 'icons/icon-maskable-512.png',
  ...['pop', 'tap', 'ding', 'boing', 'whoosh', 'splash', 'bump', 'page', 'tada', 'story_done', 'prayer_done', 'unlocked'].map((n) => `audio/sfx/${n}.mp3`),
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Only whole (200) answers from this site go in the cache: the Cache API refuses a 206.
function keep(req, res) {
  if (res.status !== 200 || new URL(req.url).origin !== location.origin) return;
  const copy = res.clone();
  caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => { /* storage full or blocked */ });
}

// Recorded narration: audio/en/*.mp3 and audio/es/*.mp3.
const isClip = (url) => url.origin === location.origin && /\/audio\/(en|es)\/[^/]+\.mp3$/.test(url.pathname);

// <audio> asks for a clip in pieces ("Range: bytes=0-") and the server answers 206, which
// the cache can't hold, so clips were never kept for offline play. Fetch the whole clip
// once, keep it, and cut each piece the player asks for out of the kept copy.
async function clip(req) {
  const url = new URL(req.url);
  url.hash = '';
  url.search = '';
  let whole = await caches.match(url.href);
  if (!whole) {
    whole = await fetch(url.href);
    if (whole.status !== 200) return whole;
    const copy = whole.clone();
    await caches.open(VERSION).then((c) => c.put(url.href, copy)).catch(() => {});
  }
  const range = req.headers.get('range');
  return range ? piece(whole, range) : whole;
}

// One "bytes=a-b", "bytes=a-" or "bytes=-n" range of a whole response, as a 206.
async function piece(whole, range) {
  const body = await whole.arrayBuffer();
  const size = body.byteLength;
  const type = whole.headers.get('content-type') || 'audio/mpeg';
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || (m[1] === '' && m[2] === '')) {
    return new Response(body, { status: 200, headers: { 'Content-Type': type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes' } });
  }
  let start;
  let end;
  if (m[1] === '') {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || start > end) {
    return new Response(null, { status: 416, statusText: 'Range Not Satisfiable', headers: { 'Content-Range': `bytes */${size}` } });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': type,
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // The clip list changes when new voices are recorded: try the network first.
  if (url.pathname.endsWith('/audio/manifest.json')) {
    // Keep the last good list if the network answers with an error page.
    e.respondWith(fetch(e.request).then((res) => {
      if (!res.ok) return caches.match(e.request).then((hit) => hit || res);
      keep(e.request, res);
      return res;
    }).catch(() => caches.match(e.request)));
    return;
  }
  if (isClip(url)) {
    e.respondWith(clip(e.request));
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      keep(e.request, res);
      return res;
    })),
  );
});
