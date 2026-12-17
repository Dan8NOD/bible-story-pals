// Narration and little synthesized sound effects (Web Audio).
// Narration plays recorded ElevenLabs clips from audio/ (made by tools/voices.mjs)
// and falls back to the device's own text-to-speech for any line without a clip.
// Inside the iOS app that fallback is the native voice (@capacitor-community/
// text-to-speech), which is steadier than the WebView's speechSynthesis.

import { store, langs } from './store.js';
import { clipId } from './phrases.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
// There is no bundler to pull in @capacitor/core, so talk to the native bridge
// directly; nativePromise is what @capacitor/core's plugin proxies call.
const cap = typeof window !== 'undefined' ? window.Capacitor : null;
const nativeTTS = !!(cap?.isNativePlatform?.() && cap.PluginHeaders?.some((h) => h.name === 'TextToSpeech'));
const LOCALES = { en: ['en-US', 'en-GB', 'en'], es: ['es-MX', 'es-US', 'es-419', 'es-ES', 'es'] };
const NICE = /(Samantha|Paulina|Monica|Mónica|Google|Siri|Natural|Enhanced|Premium)/i;
let voices = [];
let speakToken = 0;
const listeners = new Set();

function loadVoices() {
  if (synth) voices = synth.getVoices();
}
if (synth) {
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);
}

function voiceFor(lang) {
  for (const loc of LOCALES[lang]) {
    const matches = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(loc.toLowerCase()));
    if (matches.length) return matches.find((v) => NICE.test(v.name)) || matches[0];
  }
  return null;
}

export const onSpeaking = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = (on) => listeners.forEach((fn) => fn(on));

/* ---------------- recorded clips ---------------- */

let clips = { en: new Set(), es: new Set() };
const clipsReady = typeof fetch === 'undefined' ? Promise.resolve() : fetch('audio/manifest.json')
  .then((r) => (r.ok ? r.json() : null))
  .then((m) => { if (m) clips = { en: new Set(m.clips?.en || []), es: new Set(m.clips?.es || []) }; })
  .catch(() => { /* no recordings yet */ });

// One reusable element: once unlocked by a tap, iOS lets it play later clips too.
const player = typeof Audio !== 'undefined' ? new Audio() : null;
let stopClip = null;

// Resolves true once the clip has played (or was cut off), false if it could not be
// played at all, e.g. offline before the service worker had kept it.
function playClip(src, token) {
  return new Promise((resolve) => {
    if (token !== speakToken) return resolve(true);
    if (!player) return resolve(false);
    let done = false;
    const finish = (played = true) => {
      if (done) return;
      done = true;
      clearTimeout(t);
      player.onended = player.onerror = null;
      stopClip = null;
      resolve(played);
    };
    const t = setTimeout(finish, 20000);
    stopClip = () => { player.pause(); finish(); };
    player.onended = () => finish();
    player.onerror = () => finish(false);
    player.src = src;
    player.play().catch(() => finish(false));
  });
}

async function sayOne(text, lang, token) {
  const id = clipId(text);
  // A clip that won't play falls back to the device's voice, so the line is still read.
  if (clips[lang].has(id) && await playClip(`audio/${lang}/${id}.mp3`, token)) return;
  if (token !== speakToken) return;
  if (nativeTTS && await sayNative(text, lang, token)) return;
  return sayWeb(text, lang, token);
}

// Resolves true once the native voice has finished (or was cut off), false if it failed.
function sayNative(text, lang, token) {
  if (token !== speakToken) return Promise.resolve(true);
  const said = cap.nativePromise('TextToSpeech', 'speak', { text, lang: LOCALES[lang][0], rate: 0.9, pitch: 1.1, volume: 1, category: 'playback' })
    .then(() => true, () => false);
  // Never hang the game if the plugin never answers.
  const timeout = new Promise((r) => setTimeout(() => r(true), 2000 + text.length * 120));
  return Promise.race([said, timeout]);
}

function sayWeb(text, lang, token) {
  if (!synth) return new Promise((r) => setTimeout(r, 350));
  return new Promise((resolve) => {
    if (token !== speakToken) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LOCALES[lang][0];
    const v = voiceFor(lang);
    if (v) u.voice = v;
    u.rate = 0.88;
    u.pitch = 1.1;
    let done = false;
    const finish = () => { if (!done) { done = true; clearTimeout(t); resolve(); } };
    // Some engines never fire `end` (or have no voices at all); never hang the game.
    const t = setTimeout(finish, 1200 + text.length * 95);
    u.onend = finish;
    u.onerror = finish;
    synth.speak(u);
  });
}

function silence() {
  if (synth) synth.cancel();
  if (nativeTTS) cap.nativePromise('TextToSpeech', 'stop', {}).catch(() => {});
  if (stopClip) stopClip();
}

// Speak an { en, es } entry, or a list of them, in the chosen language(s):
// all English lines first, then all Spanish ones. Resolves when finished.
export async function speak(entries, { force = false } = {}) {
  const token = ++speakToken;
  silence();
  // Whatever was speaking has been cut off; every early return below leaves this off.
  emit(false);
  const list = [].concat(entries || []);
  if (!list.length) return;
  if (!store.get('narration') && !force) {
    await new Promise((r) => setTimeout(r, 350));
    return;
  }
  await clipsReady;
  if (token !== speakToken) return;
  emit(true);
  for (const lang of langs()) {
    for (const entry of list) {
      if (token !== speakToken) return;
      await sayOne(entry[lang], lang, token);
    }
  }
  if (token === speakToken) emit(false);
}

export function stopSpeaking() {
  speakToken++;
  silence();
  emit(false);
}

/* ---------------- sound effects ---------------- */

let ctx = null;
function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    loadSfxFiles(ctx);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, { type = 'sine', vol = 0.25, to = null } = {}) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(start, dur, { vol = 0.2, from = 2000, to = 400 } = {}) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + start;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(from, t0);
  f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
}

// Recorded sound effects (ElevenLabs, audio/sfx/<name>.mp3) replace the synthesized
// ones once they have loaded. A missing or undecodable file keeps the synth version.
// Each clip skips its leading silence and is levelled to the same peak.
// story_done, prayer_done and unlocked are short music stings; without them those moments play tada.
const SFX_FILES = ['pop', 'tap', 'ding', 'boing', 'whoosh', 'splash', 'bump', 'page', 'tada', 'story_done', 'prayer_done', 'unlocked'];
const SFX_PEAK = 0.45;
const recorded = {};

function loadSfxFiles(c) {
  if (typeof fetch === 'undefined') return;
  for (const name of SFX_FILES) {
    fetch(`audio/sfx/${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
      // Callback form: older iOS WebViews don't return a promise here.
      .then((data) => new Promise((ok, bad) => c.decodeAudioData(data, ok, bad)))
      .then((buf) => {
        const d = buf.getChannelData(0);
        let peak = 0;
        for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
        if (!peak) return;
        let start = 0;
        while (start < d.length && Math.abs(d[start]) < peak * 0.05) start++;
        recorded[name] = { buf, offset: Math.max(0, start / buf.sampleRate - 0.005), gain: Math.min(2, SFX_PEAK / peak) };
      })
      .catch(() => { /* keep the synthesized sound */ });
  }
}

function playRecorded(name) {
  const r = recorded[name];
  const c = r && ac();
  if (!c) return false;
  const src = c.createBufferSource();
  src.buffer = r.buf;
  const g = c.createGain();
  g.gain.value = r.gain;
  src.connect(g).connect(c.destination);
  src.start(0, r.offset);
  return true;
}

const NOTES = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319];

export const sfx = {
  pop() { if (!playRecorded('pop')) tone(500, 0, 0.12, { to: 1100, vol: 0.3 }); },
  tap() { if (!playRecorded('tap')) tone(700, 0, 0.07, { type: 'triangle', vol: 0.18 }); },
  // Counting climbs a scale, so it stays synthesized.
  count(n) { tone(NOTES[Math.min(n, NOTES.length - 1)], 0, 0.25, { type: 'triangle', vol: 0.3 }); },
  ding() {
    if (playRecorded('ding')) return;
    tone(880, 0, 0.18, { type: 'triangle' }); tone(1320, 0.1, 0.3, { type: 'triangle' });
  },
  boing() { if (!playRecorded('boing')) tone(330, 0, 0.3, { to: 160, vol: 0.22 }); },
  whoosh() { if (!playRecorded('whoosh')) noise(0, 0.35, { from: 3000, to: 300, vol: 0.15 }); },
  splash() { if (!playRecorded('splash')) noise(0, 0.5, { from: 1500, to: 200, vol: 0.25 }); },
  bump() { if (!playRecorded('bump')) tone(140, 0, 0.18, { type: 'square', vol: 0.08, to: 90 }); },
  tada() {
    if (playRecorded('tada')) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, { type: 'triangle', vol: 0.28 }));
    tone(1319, 0.5, 0.7, { type: 'triangle', vol: 0.25 });
  },
  page() { if (!playRecorded('page')) noise(0, 0.18, { from: 4000, to: 1500, vol: 0.06 }); },
  storyDone() { if (!playRecorded('story_done')) sfx.tada(); },
  prayerDone() { if (!playRecorded('prayer_done')) sfx.tada(); },
  unlocked() { if (!playRecorded('unlocked')) sfx.tada(); },
};

// Wrap so muting is respected in one place.
for (const k of Object.keys(sfx)) {
  const fn = sfx[k];
  sfx[k] = (...a) => { if (store.get('sfx')) { try { fn(...a); } catch { /* audio blocked */ } } };
}

// Mobile browsers only allow audio after a user gesture: unlock both systems on first touch.
// For a finger, browsers count the end of the touch as the gesture, not pointerdown (a mouse
// press counts at once), so a touch waits for touchend/click before unlocking.
const UNLOCK_EVENTS = ['pointerdown', 'touchend', 'click', 'keydown'];
export function unlockAudio() {
  const unlock = (e) => {
    if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return;
    try { ac(); } catch { /* ignore */ }
    if (synth) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      synth.speak(u);
    }
    if (player && !player.src) {
      // A tiny silent WAV, played inside the tap, unlocks the clip player on iOS.
      player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
      player.play().catch(() => {});
    }
    UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, unlock, true));
  };
  UNLOCK_EVENTS.forEach((ev) => window.addEventListener(ev, unlock, true));
}
