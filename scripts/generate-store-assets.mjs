#!/usr/bin/env node
/** Generates Play Store + App Store marketing assets (Biscuit-style rounded + shadow). */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '../store/assets');

const BLUE_TOP = '#1976D2';
const BLUE_BOTTOM = '#0D47A1';
const BLUE_FEATURE = '#1565C0';

/** ~22% corner radius — similar to iOS / Biscuit-style app icons */
function tileSvg(size, fontSize, opts = {}) {
  const pad = Math.round(size * 0.08);
  const tile = size - pad * 2;
  const r = Math.round(tile * 0.22);
  const x = pad;
  const y = pad;
  const shadowDy = Math.round(size * 0.028);
  const shadowBlur = Math.round(size * 0.045);
  const bg = opts.background ?? 'transparent';

  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="tileGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${BLUE_TOP}"/>
      <stop offset="100%" stop-color="${BLUE_BOTTOM}"/>
    </linearGradient>
    <filter id="softShadow" x="-30%" y="-30%" width="160%" height="180%">
      <feDropShadow dx="0" dy="${shadowDy}" stdDeviation="${shadowBlur}" flood-color="#0A2A4D" flood-opacity="0.38"/>
      <feDropShadow dx="0" dy="${Math.round(shadowDy * 0.4)}" stdDeviation="${Math.round(shadowBlur * 0.35)}" flood-color="#000000" flood-opacity="0.12"/>
    </filter>
    <clipPath id="tileClip">
      <rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="${r}" ry="${r}"/>
    </clipPath>
  </defs>
  ${bg !== 'transparent' ? `<rect width="100%" height="100%" fill="${bg}"/>` : ''}
  <g filter="url(#softShadow)">
    <rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="${r}" ry="${r}" fill="url(#tileGrad)"/>
    <rect x="${x}" y="${y}" width="${tile}" height="${Math.round(tile * 0.45)}" rx="${r}" ry="${r}" fill="#FFFFFF" opacity="0.08" clip-path="url(#tileClip)"/>
  </g>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
    font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
    font-weight="700" font-size="${fontSize}" fill="#FFFFFF"
    style="text-shadow: 0 2px 8px rgba(0,0,0,0.22)">DogSafe</text>
</svg>`;
}

function featureSvg() {
  const iconSize = 280;
  const iconX = 120;
  const iconY = 110;
  const r = Math.round(iconSize * 0.22);
  return `<svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E88E5"/>
      <stop offset="50%" stop-color="${BLUE_FEATURE}"/>
      <stop offset="100%" stop-color="#0D47A1"/>
    </linearGradient>
    <linearGradient id="iconGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${BLUE_TOP}"/>
      <stop offset="100%" stop-color="${BLUE_BOTTOM}"/>
    </linearGradient>
    <filter id="iconShadow" x="-40%" y="-40%" width="180%" height="200%">
      <feDropShadow dx="0" dy="14" stdDeviation="22" flood-color="#062035" flood-opacity="0.45"/>
    </filter>
    <clipPath id="iconClip">
      <rect x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" rx="${r}" ry="${r}"/>
    </clipPath>
  </defs>
  <rect width="1024" height="500" fill="url(#bgGrad)"/>
  <circle cx="920" cy="80" r="120" fill="#FFFFFF" opacity="0.06"/>
  <circle cx="80" cy="420" r="90" fill="#FFFFFF" opacity="0.05"/>
  <g filter="url(#iconShadow)">
    <rect x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" rx="${r}" ry="${r}" fill="url(#iconGrad)"/>
    <rect x="${iconX}" y="${iconY}" width="${iconSize}" height="${Math.round(iconSize * 0.45)}" rx="${r}" ry="${r}" fill="#FFFFFF" opacity="0.1" clip-path="url(#iconClip)"/>
  </g>
  <text x="${iconX + iconSize / 2}" y="${iconY + iconSize / 2 + 8}" text-anchor="middle" dominant-baseline="middle"
    font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
    font-weight="700" font-size="44" fill="#FFFFFF">DogSafe</text>
  <text x="460" y="175" text-anchor="start"
    font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
    font-weight="700" font-size="72" fill="#FFFFFF">DogSafe</text>
  <text x="460" y="240" text-anchor="start"
    font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
    font-weight="400" font-size="32" fill="#E3F2FD">Dog walk safety checker</text>
  <text x="460" y="310" text-anchor="start"
    font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
    font-weight="400" font-size="24" fill="#BBDEFB">Weather · Pavement heat · Breed risks</text>
</svg>`;
}

async function render(svg, outPath, w, h) {
  await sharp(Buffer.from(svg)).resize(w, h).png().toFile(outPath);
  console.log(`Created ${path.basename(outPath)} (${w}x${h})`);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  // App Store: white canvas + rounded tile + shadow (Biscuit-style presentation)
  await render(
    tileSvg(1024, 148, { background: '#FFFFFF' }),
    path.join(OUT, 'app-store-icon-1024.png'),
    1024,
    1024,
  );

  // Play Store icon: full-bleed rounded tile fills more of the square
  await render(tileSvg(512, 74), path.join(OUT, 'play-icon-512.png'), 512, 512);

  // Preview variant with padding (for docs / social)
  await render(
    tileSvg(512, 74, { background: '#F5F8FC' }),
    path.join(OUT, 'icon-preview-512.png'),
    512,
    512,
  );

  await render(featureSvg(), path.join(OUT, 'feature-graphic-1024x500.png'), 1024, 500);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
