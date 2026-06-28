#!/usr/bin/env node
/** Sync in-app icons (iOS + Android) from DogSafe brand tile — full-bleed for home screen. */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMG = path.join(__dirname, '../assets/images');

const BLUE_TOP = '#1976D2';
const BLUE_BOTTOM = '#0D47A1';
const BLUE_SOLID = '#1565C0';

/** Full-bleed app icon (iOS/Android apply their own masks — no shadow in binary). */
function fullBleedIconSvg(size, fontSize) {
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${BLUE_TOP}"/>
      <stop offset="100%" stop-color="${BLUE_BOTTOM}"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect width="100%" height="${Math.round(size * 0.42)}" fill="#FFFFFF" opacity="0.07"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
    font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
    font-weight="700" font-size="${fontSize}" fill="#FFFFFF">DogSafe</text>
</svg>`;
}

/** Android adaptive foreground — logo in safe zone (transparent bg). */
function androidForegroundSvg(size, fontSize) {
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${BLUE_TOP}"/>
      <stop offset="100%" stop-color="${BLUE_BOTTOM}"/>
    </linearGradient>
  </defs>
  <rect x="${Math.round(size * 0.12)}" y="${Math.round(size * 0.12)}"
    width="${Math.round(size * 0.76)}" height="${Math.round(size * 0.76)}"
    rx="${Math.round(size * 0.17)}" fill="url(#g)"/>
  <rect x="${Math.round(size * 0.12)}" y="${Math.round(size * 0.12)}"
    width="${Math.round(size * 0.76)}" height="${Math.round(size * 0.34)}"
    rx="${Math.round(size * 0.17)}" fill="#FFFFFF" opacity="0.08"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
    font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
    font-weight="700" font-size="${fontSize}" fill="#FFFFFF">DogSafe</text>
</svg>`;
}

function solidBackgroundSvg(size, color) {
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${color}"/>
</svg>`;
}

function notificationIconSvg(size) {
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <circle cx="${Math.round(size * 0.36)}" cy="${Math.round(size * 0.38)}" r="${Math.round(size * 0.05)}" fill="#FFFFFF"/>
  <circle cx="${Math.round(size * 0.5)}" cy="${Math.round(size * 0.33)}" r="${Math.round(size * 0.055)}" fill="#FFFFFF"/>
  <circle cx="${Math.round(size * 0.64)}" cy="${Math.round(size * 0.38)}" r="${Math.round(size * 0.05)}" fill="#FFFFFF"/>
  <ellipse cx="${Math.round(size * 0.5)}" cy="${Math.round(size * 0.58)}" rx="${Math.round(size * 0.12)}" ry="${Math.round(size * 0.09)}" fill="#FFFFFF"/>
</svg>`;
}

async function render(svg, outPath, size) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(outPath);
  console.log(`Updated ${path.basename(outPath)} (${size}x${size})`);
}

async function main() {
  fs.mkdirSync(IMG, { recursive: true });

  await render(fullBleedIconSvg(1024, 164), path.join(IMG, 'icon.png'), 1024);
  await render(androidForegroundSvg(1024, 120), path.join(IMG, 'android-icon-foreground.png'), 1024);
  await render(solidBackgroundSvg(1024, BLUE_SOLID), path.join(IMG, 'android-icon-background.png'), 1024);
  await render(notificationIconSvg(96), path.join(IMG, 'notification-icon.png'), 96);
  await render(notificationIconSvg(96), path.join(IMG, 'android-icon-monochrome.png'), 96);
  await render(fullBleedIconSvg(512, 82), path.join(IMG, 'splash-icon.png'), 512);
  await render(fullBleedIconSvg(48, 8), path.join(IMG, 'favicon.png'), 48);

  // Keep store marketing icon in sync
  const storeOut = path.join(__dirname, '../store/assets');
  fs.mkdirSync(storeOut, { recursive: true });
  await sharp(path.join(IMG, 'icon.png')).resize(1024, 1024).png().toFile(path.join(storeOut, 'app-store-icon-1024.png'));
  await sharp(path.join(IMG, 'icon.png')).resize(512, 512).png().toFile(path.join(storeOut, 'play-icon-512.png'));
  console.log('Updated store/assets app-store-icon-1024.png and play-icon-512.png');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
