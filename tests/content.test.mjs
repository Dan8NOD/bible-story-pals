// Checks the story and prayer data in Node, with no browser, so a session that can't run
// Chromium can still check a new story before it opens a pull request:
// - every line has English and Spanish, with Spanish ¡…! and ¿…? marks in pairs;
// - every picture uses art that exists, on a background that exists, inside the stage;
// - every game uses a game type that exists and has what that type needs;
// - every story has its passage for grown-ups (REFS in js/main.js);
// - the recorded clips in audio/manifest.json and the files in audio/ match.
// Run: node tests/content.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORLDS, STORIES } from '../js/stories.js';
import { PRAYERS, FREE_PRAYERS } from '../js/prayers.js';
import { ART, place, sceneSVG } from '../js/art.js';
import { allPhrases, clipId } from '../js/phrases.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = (p) => readFileSync(join(root, p), 'utf8');
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };

// What the code supports, read from the code itself so this test never goes stale.
const BACKGROUNDS = new Set([...source('js/art.js').matchAll(/case '(\w+)':/g)].map((m) => m[1]));
const GAME_TYPES = new Set([...source('js/games.js').matchAll(/cfg\.type === '(\w+)'/g)].map((m) => m[1]));
assert.ok(BACKGROUNDS.has('day') && GAME_TYPES.has('collect'), 'could not read backgrounds or game types');

/* ---------------- words ---------------- */

const pairs = (s, open, close) => (s.split(open).length - 1) === (s.split(close).length - 1);
// Every { en, es } entry anywhere under `value`.
function eachLine(value, where, fn) {
  if (Array.isArray(value)) value.forEach((v, i) => eachLine(v, `${where}[${i}]`, fn));
  else if (value && typeof value === 'object') {
    if ('en' in value || 'es' in value) fn(value, where);
    else for (const [k, v] of Object.entries(value)) eachLine(v, `${where}.${k}`, fn);
  }
}
function checkLine(entry, where) {
  for (const lang of ['en', 'es']) {
    const text = entry[lang];
    check(typeof text === 'string' && text.trim() !== '', `${where}: no ${lang === 'en' ? 'English' : 'Spanish'}`);
    if (typeof text !== 'string') continue;
    check(text === text.trim() && !/\s{2,}/.test(text), `${where}.${lang}: extra spaces in "${text}"`);
    check(!/\b(TODO|TBD|FIXME)\b|undefined/.test(text), `${where}.${lang}: placeholder text in "${text}"`);
  }
  if (typeof entry.es === 'string') {
    check(pairs(entry.es, '¡', '!'), `${where}.es: ¡ and ! don't pair up in "${entry.es}"`);
    check(pairs(entry.es, '¿', '?'), `${where}.es: ¿ and ? don't pair up in "${entry.es}"`);
  }
}

/* ---------------- pictures ---------------- */

const onStage = (x, y) => typeof x === 'number' && typeof y === 'number' && x >= 0 && x <= 1000 && y >= 0 && y <= 600;
const artOk = (name, where) => check(typeof ART[name] === 'function', `${where}: no art called "${name}" in js/art.js`);
// Draws one piece the way the game would, so a bad option shows up as text, not on a child's screen.
function draws(name, opts, where) {
  if (typeof ART[name] !== 'function') return;
  try {
    const svg = ART[name](opts || {});
    check(typeof svg === 'string' && !/undefined|NaN/.test(svg), `${where}: "${name}" draws undefined or NaN`);
  } catch (e) {
    problems.push(`${where}: "${name}" throws ${e.message}`);
  }
}
function checkPlace(item, where, { stage = true } = {}) {
  if (!Array.isArray(item)) { problems.push(`${where}: expected [art, x, y, scale, opts, anim]`); return; }
  const [name, x, y, s = 1] = item;
  artOk(name, where);
  if (name !== 'raw' && stage) check(onStage(x, y), `${where}: "${name}" at ${x},${y} is off the 1000×600 stage`);
  check(typeof s === 'number' && s > 0, `${where}: "${name}" has scale ${s}`);
  if (typeof ART[name] === 'function') {
    try {
      check(!/undefined|NaN/.test(place(...item)), `${where}: "${name}" draws undefined or NaN`);
    } catch (e) { problems.push(`${where}: ${e.message}`); }
  }
}
function checkScene(scene, where) {
  if (!scene) { problems.push(`${where}: no scene`); return; }
  check(BACKGROUNDS.has(scene.bg), `${where}: unknown background "${scene.bg}" (known: ${[...BACKGROUNDS].join(', ')})`);
  (scene.items || []).forEach((it, i) => checkPlace(it, `${where}.items[${i}]`));
  try { sceneSVG(scene); } catch (e) { problems.push(`${where}: ${e.message}`); }
}

/* ---------------- games ---------------- */

function checkItems(items, where, needKey = false) {
  check(Array.isArray(items) && items.length > 0, `${where}: no items`);
  (items || []).forEach((it, i) => {
    artOk(it.art, `${where}[${i}]`);
    draws(it.art, it.opts, `${where}[${i}]`);
    check(onStage(it.x, it.y), `${where}[${i}]: "${it.art}" at ${it.x},${it.y} is off the stage`);
    if (needKey) check(typeof it.key === 'string' && it.key !== '', `${where}[${i}]: no key`);
  });
}
function checkGame(g, where) {
  check(GAME_TYPES.has(g.type), `${where}: unknown game type "${g.type}" (known: ${[...GAME_TYPES].join(', ')})`);
  check(!g.bg || BACKGROUNDS.has(g.bg), `${where}: unknown background "${g.bg}"`);
  (g.decor || []).forEach((d, i) => checkPlace(d, `${where}.decor[${i}]`));
  if (g.type === 'collect') {
    check(['fly', 'reveal', 'transform'].includes(g.mode), `${where}: collect mode "${g.mode}"`);
    checkItems(g.items, `${where}.items`);
    if (g.mode === 'fly') {
      check(Array.isArray(g.targetPoint) && onStage(...g.targetPoint), `${where}: fly mode needs a targetPoint on the stage`);
      if (g.target) checkPlace(g.target, `${where}.target`);
    }
    if (g.mode === 'reveal') (g.items || []).forEach((it, i) => check(it.word, `${where}.items[${i}]: reveal mode says a word for each item`));
    if (g.mode === 'transform') (g.items || []).forEach((it, i) => check(it.after, `${where}.items[${i}]: transform mode needs "after"`));
  }
  if (g.type === 'prompt') {
    checkItems(g.items, `${where}.items`, true);
    const keys = new Set((g.items || []).map((it) => it.key));
    check(Array.isArray(g.rounds) && g.rounds.length > 0, `${where}: no rounds`);
    (g.rounds || []).forEach((r, i) => {
      check(keys.has(r.key), `${where}.rounds[${i}]: asks for "${r.key}", which no item has`);
      check(r.say, `${where}.rounds[${i}]: nothing to say`);
    });
    check(!g.maxRounds || g.maxRounds <= (g.rounds || []).length, `${where}: maxRounds is more than the rounds`);
  }
  if (g.type === 'memory') {
    // Two rows of 170-wide cards: six pairs would run off the 1000-wide stage.
    check(Array.isArray(g.pairs) && g.pairs.length >= 2 && g.pairs.length <= 5, `${where}: memory needs 2 to 5 pairs`);
    const keys = (g.pairs || []).map((p) => p.key);
    check(new Set(keys).size === keys.length, `${where}: two pairs share a key`);
    (g.pairs || []).forEach((p, i) => { artOk(p.art, `${where}.pairs[${i}]`); draws(p.art, p.opts, `${where}.pairs[${i}]`); });
  }
  if (g.type === 'seek') {
    check(Array.isArray(g.spots) && g.spots.length >= 2, `${where}: seek needs at least 2 hiding spots`);
    (g.spots || []).forEach(([x, y], i) => check(onStage(x, y), `${where}.spots[${i}]: ${x},${y} is off the stage`));
    check(Number.isInteger(g.finds) && g.finds > 0, `${where}: seek needs a whole number of finds`);
    check(Array.isArray(g.decoys) && g.decoys.length > 0, `${where}: seek needs decoys`);
    (g.decoys || []).forEach((d, i) => artOk(d, `${where}.decoys[${i}]`));
    for (const k of ['hide', 'cover']) if (g[k]) { artOk(g[k].art, `${where}.${k}`); draws(g[k].art, g[k].opts, `${where}.${k}`); }
  }
  if (g.type === 'steer') check(Number.isInteger(g.goal) && g.goal > 0, `${where}: steer needs a goal`);
}

/* ---------------- stories ---------------- */

const ids = WORLDS.flatMap((w) => w.stories);
check(new Set(ids).size === ids.length, `a story is in more than one world: ${ids.join(', ')}`);
STORIES.forEach((s, i) => check(s, `WORLDS lists "${ids[i]}", which isn't in ALL (js/stories.js)`));
for (const w of WORLDS) eachLine(w.title, `world ${w.id}.title`, checkLine);

const REFS = source('js/main.js').match(/const REFS = \{([\s\S]*?)\n\};/)?.[1] || '';
for (const s of STORIES.filter(Boolean)) {
  const at = `story ${s.id}`;
  eachLine(s, at, checkLine);
  check(/^#[0-9a-f]{6}$/i.test(s.color), `${at}: color "${s.color}" isn't #rrggbb`);
  check(s.title && s.lesson, `${at}: needs a title and a lesson`);
  check(Array.isArray(s.pages) && s.pages.length >= 2, `${at}: needs at least 2 pages`);
  check(Number.isInteger(s.cover) && s.cover >= 0 && s.cover < (s.pages || []).length, `${at}: cover ${s.cover} isn't one of its pages`);
  (s.pages || []).forEach((p, i) => { check(p.text, `${at}.pages[${i}]: no text`); checkScene(p.scene, `${at}.pages[${i}].scene`); });
  if (s.game) checkGame(s.game, `${at}.game`); else problems.push(`${at}: no game`);
  check(new RegExp(`^\\s*${s.id}: '`, 'm').test(REFS), `${at}: no passage in REFS (js/main.js) for the grown-ups screen`);
}

/* ---------------- prayers ---------------- */

const prayerIds = PRAYERS.map((p) => p.id);
check(new Set(prayerIds).size === prayerIds.length, 'two prayers share an id');
FREE_PRAYERS.forEach((id) => check(prayerIds.includes(id), `FREE_PRAYERS names "${id}", which isn't a prayer`));
for (const p of PRAYERS) {
  const at = `prayer ${p.id}`;
  eachLine(p, at, checkLine);
  check(/^#[0-9a-f]{6}$/i.test(p.color), `${at}: color "${p.color}" isn't #rrggbb`);
  check(Number.isInteger(p.cover) && p.cover >= 0 && p.cover < p.steps.length, `${at}: cover ${p.cover} isn't one of its steps`);
  p.steps.forEach((st, i) => checkScene(st.scene, `${at}.steps[${i}].scene`));
}

/* ---------------- recorded clips ---------------- */

const manifest = JSON.parse(source('audio/manifest.json'));
const phrases = allPhrases();
let unvoiced = 0;
for (const lang of ['en', 'es']) {
  const listed = manifest.clips[lang] || [];
  const files = readdirSync(join(root, 'audio', lang)).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4));
  const onDisk = new Set(files);
  const inList = new Set(listed);
  check(inList.size === listed.length, `audio/manifest.json lists a ${lang} clip twice`);
  for (const id of listed) check(onDisk.has(id), `audio/manifest.json lists ${lang}/${id}.mp3, which isn't in audio/${lang}/`);
  for (const id of files) check(inList.has(id), `audio/${lang}/${id}.mp3 isn't in audio/manifest.json, so it is never played`);
  // A line without a clip is read by the device voice: allowed (new stories ship before their
  // voices are recorded), but worth knowing.
  unvoiced += phrases.filter((e) => !inList.has(clipId(e[lang]))).length;
}

if (problems.length) {
  console.error(`${problems.length} problem(s) in the story data:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`✓ ${STORIES.length} stories and ${PRAYERS.length} prayers: words in both languages, art, scenes and games all check out`);
console.log(`✓ ${manifest.clips.en.length + manifest.clips.es.length} recorded clips match audio/; ${unvoiced} line(s) use the device voice until recorded`);
