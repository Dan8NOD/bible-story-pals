// Tiny persistent settings + progress. Storage can be blocked (private mode,
// some kid-tablet profiles), so every access is guarded and we fall back to memory.

const KEY = 'bsp:v1';

function defaults() {
  const nav = (typeof navigator !== 'undefined' && navigator.language) || 'en';
  // world: the map on screen. owned: App Store products bought, as last reported (see unlocks.js).
  return { lang: nav.toLowerCase().startsWith('es') ? 'es' : 'en', narration: true, sfx: true, stars: {}, world: 'island', owned: [] };
}

let state = defaults();
try {
  const raw = localStorage.getItem(KEY);
  const saved = raw && JSON.parse(raw);
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    const { lang, stars, narration, sfx } = saved;
    state = {
      ...state,
      ...saved,
      lang: ['en', 'es', 'both'].includes(lang) ? lang : state.lang,
      stars: stars && typeof stars === 'object' && !Array.isArray(stars) ? stars : state.stars,
      narration: typeof narration === 'boolean' ? narration : state.narration,
      sfx: typeof sfx === 'boolean' ? sfx : state.sfx,
    };
  }
} catch { /* storage unavailable */ }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

export const store = {
  get: (k) => state[k],
  set(k, v) { state[k] = v; save(); },
  hasStar: (id) => !!state.stars[id],
  giveStar(id) { state.stars = { ...state.stars, [id]: true }; save(); },
  starCount: () => Object.keys(state.stars).length,
  reset() { state = { ...state, stars: {} }; save(); },
};

// Which languages to show/speak for the current setting: 'en', 'es' or 'both'.
export const langs = () => (state.lang === 'both' ? ['en', 'es'] : [state.lang]);
