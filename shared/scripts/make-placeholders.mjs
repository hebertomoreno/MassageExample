// Generates soft, spa-toned placeholder photos into shared/placeholders/.
// Run: node shared/scripts/make-placeholders.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../placeholders/', import.meta.url));
mkdirSync(out, { recursive: true });

const images = {
  'hero.jpg': { w: 2000, h: 1100, colors: ['#f1e9dd', '#d9c7ae', '#a9b9a2'] },
  'studio.jpg': { w: 1400, h: 1050, colors: ['#e3eadf', '#c4d1bd', '#8fa38e'] },
  'about.jpg': { w: 1400, h: 1050, colors: ['#f4ede4', '#dcc4a8', '#b79a7b'] },
  'swedish.jpg': { w: 1200, h: 800, colors: ['#eef2ea', '#c8d6c2', '#7f9a80'] },
  'deep-tissue.jpg': { w: 1200, h: 800, colors: ['#f3e8db', '#d8b994', '#a7825e'] },
  'hot-stone.jpg': { w: 1200, h: 800, colors: ['#ece7e1', '#b9aea3', '#6f655c'] },
  'prenatal.jpg': { w: 1200, h: 800, colors: ['#f6ecea', '#e2c5bd', '#b88f86'] },
  'sports.jpg': { w: 1200, h: 800, colors: ['#e8eef0', '#b9cbd0', '#71909a'] },
  'aromatherapy.jpg': { w: 1200, h: 800, colors: ['#f0ecf3', '#d2c6dc', '#9682a8'] },
};

for (const [name, { w, h, colors }] of Object.entries(images)) {
  const [a, b, c] = colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset="0.55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>
      </linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="${w / 40}"/></filter>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <g filter="url(#blur)" opacity="0.55">
      <ellipse cx="${w * 0.72}" cy="${h * 0.62}" rx="${w * 0.16}" ry="${h * 0.09}" fill="${c}"/>
      <ellipse cx="${w * 0.78}" cy="${h * 0.48}" rx="${w * 0.12}" ry="${h * 0.07}" fill="${b}"/>
      <ellipse cx="${w * 0.7}" cy="${h * 0.37}" rx="${w * 0.08}" ry="${h * 0.05}" fill="${c}"/>
      <circle cx="${w * 0.2}" cy="${h * 0.25}" r="${w * 0.12}" fill="#ffffff"/>
    </g>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toFile(out + name);
  console.log('wrote', name);
}
