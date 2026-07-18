#!/usr/bin/env node
/** Capture store screenshots from mock-screens.html at Apple + Google Play sizes. */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const HTML = path.join(ROOT, 'store/screenshots/mock-screens.html');
const OUT = path.join(ROOT, 'store/assets/screenshots');

const SCREENS = [
  { id: 'screen-home', name: '01-home' },
  { id: 'screen-walktimes', name: '02-walk-times' },
  { id: 'screen-log', name: '03-walk-log' },
  { id: 'screen-dogs', name: '04-dogs' },
  { id: 'screen-settings', name: '05-settings' },
];

const SIZES = [
  { label: 'ios-6.9', width: 1320, height: 2868 },
  { label: 'ios-6.7', width: 1284, height: 2778 },
  { label: 'ios-6.5', width: 1242, height: 2688 },
  { label: 'ios-ipad-13', width: 2064, height: 2752 },
  { label: 'android', width: 1080, height: 1920 },
];

async function main() {
  for (const size of SIZES) {
    fs.mkdirSync(path.join(OUT, size.label), { recursive: true });
  }

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
  await page.goto(`file://${HTML}`);

  for (const screen of SCREENS) {
    const selector = `#${screen.id} .phone`;
    const el = page.locator(selector);
    await el.waitFor({ state: 'visible' });

    const buffer = await el.screenshot({ type: 'png' });

    for (const size of SIZES) {
      const outPath = path.join(OUT, size.label, `${screen.name}.png`);
      await sharp(buffer)
        .resize(size.width, size.height, {
          fit: 'cover',
          position: 'centre',
        })
        .png()
        .toFile(outPath);
      console.log(`${size.label}/${screen.name}.png (${size.width}x${size.height})`);
    }
  }

  await browser.close();
  console.log(`\nScreenshots saved to:\n${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
