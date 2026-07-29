import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCALES = ['en', 'de', 'fr', 'es', 'it', 'pt', 'da', 'fi', 'sv'];

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Deep-merge extension keys into existing locale data without removing existing keys. */
function deepMerge(target, source) {
  const output = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (isPlainObject(value) && isPlainObject(output[key])) {
      output[key] = deepMerge(output[key], value);
    } else {
      output[key] = value;
    }
  }
  return output;
}

for (const lang of LOCALES) {
  const extPath = path.join(__dirname, `i18n-extensions-${lang}.json`);
  const localePath = path.join(__dirname, '..', 'src', 'i18n', 'locales', `${lang}.json`);

  if (!fs.existsSync(extPath)) {
    console.warn(`Missing ${path.basename(extPath)}, skipping`);
    continue;
  }

  const existing = JSON.parse(fs.readFileSync(localePath, 'utf8'));
  const extension = JSON.parse(fs.readFileSync(extPath, 'utf8'));
  const merged = deepMerge(existing, extension);

  fs.writeFileSync(localePath, `${JSON.stringify(merged, null, 2)}\n`);
  console.log(`Merged i18n-extensions-${lang}.json → locales/${lang}.json`);
}
