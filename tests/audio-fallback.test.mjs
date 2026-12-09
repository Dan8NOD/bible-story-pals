// Exercise the real narration module without Chromium or any external service.
// A failed recorded clip must be spoken once; cancelling it must stay silent.
import assert from 'node:assert/strict';
import { clipId } from '../js/phrases.js';
import { store } from '../js/store.js';

const line = { en: 'Hello.', es: 'Hola.' };
const spoken = [];
const native = [];
const players = [];
let mode = 'ended';
let nativeFails = false;
globalThis.fetch = async () => ({
  ok: true,
  json: async () => ({ clips: { en: [clipId(line.en)], es: [] } }),
});
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) { this.text = text; }
};
globalThis.window = {
  speechSynthesis: {
    getVoices: () => [],
    addEventListener() {},
    cancel() {},
    speak(u) { spoken.push(u.text); queueMicrotask(() => u.onend?.()); },
  },
};
globalThis.Audio = class {
  constructor() { players.push(this); }
  play() {
    if (mode === 'reject') return Promise.reject(new Error('play refused'));
    if (mode !== 'pending') queueMicrotask(() => {
      if (mode === 'error') this.onerror?.();
      else this.onended?.();
    });
    return Promise.resolve();
  }
  pause() { this.paused = true; }
};
store.set('lang', 'en');
store.set('narration', true);
const audio = await import('../js/audio.js?test=web');
for (const result of ['ended', 'reject', 'error']) {
  mode = result;
  spoken.length = 0;
  await audio.speak(line);
  assert.deepEqual(spoken, result === 'ended' ? [] : [line.en], result);
  assert.equal(players[0].src, `audio/en/${clipId(line.en)}.mp3`);
}
console.log('✓ recorded playback succeeds, or falls back once on rejection/media error');

mode = 'pending';
spoken.length = 0;
const speaking = audio.speak(line);
await new Promise((resolve) => setImmediate(resolve));
audio.stopSpeaking();
await speaking;
assert.equal(players[0].paused, true);
assert.deepEqual(spoken, [], 'a cancelled clip must not restart as device speech');
console.log('✓ cancelling a clip does not trigger fallback speech');

window.Capacitor = {
  isNativePlatform: () => true,
  PluginHeaders: [{ name: 'TextToSpeech' }],
  nativePromise: async (plugin, method, options) => {
    if (method !== 'speak') return;
    if (nativeFails) throw new Error('native voice unavailable');
    native.push(options.text);
  },
};
const nativeAudio = await import('../js/audio.js?test=native');
mode = 'error';
await nativeAudio.speak(line);
assert.deepEqual(native, [line.en]);
assert.deepEqual(spoken, [], 'native fallback should not also use web speech');
nativeFails = true;
await nativeAudio.speak(line);
assert.deepEqual(spoken, [line.en], 'failed native fallback should use web speech');
console.log('✓ failed recordings use native speech, then web speech if native fails');
