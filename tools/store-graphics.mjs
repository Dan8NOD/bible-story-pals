// Google Play listing graphics, drawn from the game's own vector art (js/art.js) and font,
// so nothing is upscaled. Run: node tools/store-graphics.mjs
//
//   store/google-play/icon-512.png               512x512, 32-bit PNG, full square (Play rounds it)
//   store/google-play/feature-graphic-en.png     1024x500, 24-bit PNG, no alpha
//   store/google-play/feature-graphic-es.png     the same for the Spanish (Latin America) listing
//
// The App Store icon is the 1024 PNG that tools/make-icons.mjs writes into the iOS project.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { place, ART } from '../js/art.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const out = join(root, 'store/google-play');
mkdirSync(out, { recursive: true });

// The app icon, as tools/make-icons.mjs draws it, without the rounded corners.
const GRASS = '<path d="M0 400 Q256 340 512 400 L512 512 L0 512 Z" fill="#8bc34a"/>';
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc6f2"/><stop offset="1" stop-color="#d8f1ff"/></linearGradient></defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g transform="translate(256 330) scale(2.3)">${ART.rainbow()}</g>
  ${GRASS}
  ${place('star', 410, 110, 0.75)}
  ${place('sheep', 256, 300, 2.6)}
</svg>`;

// Feature graphic: the name and what it is in the middle, the story pals around it.
// Google crops and overlays the edges in some places, so everything sits well inside.
const TEXT = {
  en: { name: 'Bible Story Pals', line: 'Bible stories read aloud in English & Spanish', size: 92 },
  es: { name: 'Amiguitos de la Biblia', line: 'Historias bíblicas en voz alta en español e inglés', size: 78 },
};
const feature = (lang) => {
  const T = TEXT[lang];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500" width="1024" height="500">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc6f2"/><stop offset="1" stop-color="#d8f1ff"/></linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#sky)"/>
  ${place('cloud', 170, 70, 0.7)}${place('cloud', 880, 60, 0.6)}
  ${place('sun', 950, 120, 0.55, { mood: 'happy' })}
  ${place('star', 82, 160, 0.42)}
  <g transform="translate(780 359) scale(1.23)">${ART.rainbow()}</g>
  <path d="M0 402 Q300 352 520 392 Q760 436 1024 384 L1024 500 L0 500 Z" fill="#8bc34a"/>
  <path d="M0 440 Q320 412 560 446 Q800 474 1024 438 L1024 500 L0 500 Z" fill="#7cb342"/>
  ${place('ark', 160, 386, 0.95)}
  ${place('sheep', 300, 408, 0.72)}
  ${place('person', 410, 418, 0.8, { mood: 'happy', arms: 'up' })}
  ${place('lion', 640, 418, 0.7)}
  ${place('giraffe', 760, 400, 0.72)}
  ${place('elephant', 880, 414, 0.66)}
  ${place('bird', 300, 120, 0.5, { color: '#f06292' })}
  ${place('bird', 690, 96, 0.42, { color: '#42a5f5' })}
  <g font-family="'Baloo 2'" text-anchor="middle" font-weight="800">
    <text x="512" y="${T.size > 85 ? 205 : 198}" font-size="${T.size}" fill="#4a3326" stroke="#ffffff" stroke-width="14" stroke-linejoin="round" paint-order="stroke">${T.name}</text>
    <text x="512" y="262" font-size="31" font-weight="700" fill="#4a3326" stroke="#ffffff" stroke-width="8" stroke-linejoin="round" paint-order="stroke">${T.line}</text>
  </g>
</svg>`;
};

const font = readFileSync(join(root, 'fonts/baloo2-latin.woff2')).toString('base64');
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
const render = async (svg, w, h, file, alpha) => {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><head><style>@font-face{font-family:'Baloo 2';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:400 800}
    body{margin:0;background:${alpha ? 'transparent' : '#ffffff'}}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.load("800 40px 'Baloo 2'").then(() => document.fonts.ready));
  await page.screenshot({ path: join(out, file), omitBackground: alpha });
  console.log(`✓ store/google-play/${file} ${w}x${h}`);
};
// Play asks for a 32-bit PNG icon (RGBA). A screenshot of opaque art comes out as 24-bit,
// so draw the art onto a canvas, which encodes RGBA; every pixel is still solid.
await page.setContent('<html><body style="margin:0"></body></html>');
const png = await page.evaluate(async (svg) => {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  c.getContext('2d').drawImage(img, 0, 0, 512, 512);
  return c.toDataURL('image/png').split(',')[1];
}, icon);
writeFileSync(join(out, 'icon-512.png'), Buffer.from(png, 'base64'));
console.log('✓ store/google-play/icon-512.png 512x512 RGBA');
for (const lang of Object.keys(TEXT)) await render(feature(lang), 1024, 500, `feature-graphic-${lang}.png`, false);
await browser.close();
