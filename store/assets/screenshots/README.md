# Store screenshots

Phone and tablet screenshots for App Store and Google Play upload.

## Folders

| Folder | Size | Platform |
|--------|------|----------|
| `ios-6.9/` | 1320 × 2868 | **Apple** — iPhone 6.9" display (primary, required) |
| `ios-6.7/` | 1284 × 2778 | **Apple** — iPhone 6.7" display |
| `ios-6.5/` | 1242 × 2688 | **Apple** — iPhone 6.5" display |
| `ios-ipad-13/` | 2064 × 2752 | **Apple** — iPad 13" display (required when `supportsTablet: true`) |
| `android/` | 1080 × 1920 | **Google Play** phone screenshots |

Each folder contains **5 screens** for **DogSafe 1.0.4 (build 25)**:

| File | Screen |
|------|--------|
| `01-home.png` | Home — streak bar, emergency search, first-aid dropdown, call vet, GPS location |
| `02-walk-times.png` | Walk Times — weather alerts, peak heat, 24-hour grid, recommended windows |
| `03-walk-log.png` | Walk & Activity log — calendar day filter, streak days, recent entries |
| `04-dogs.png` | Dogs — profiles and home screen widget preview |
| `05-settings.png` | Settings — clock, °C/°F, surfaces, notifications, indoor activities |

## Regenerate

```bash
npm run store:screenshots
```

Requires Playwright (installed with devDependencies). First run may need:

```bash
npx playwright install chromium
```

## Upload

### Apple App Store Connect
1. https://appstoreconnect.apple.com/apps/6783847517
2. Version **1.0.4** → **Screenshots**
3. **iPhone 6.9" Display** → upload all 5 from `ios-6.9/` (primary)
4. **iPhone 6.7" Display** → upload all 5 from `ios-6.7/` (optional if 6.9 uploaded)
5. **iPad 13" Display** → upload all 5 from `ios-ipad-13/`

### Google Play Console
1. **Main store listing** → **Phone screenshots**
2. Upload all 5 from `android/` (minimum 2 required)

Path on your Mac:

```
/Users/waynebuckley/Projects/DogSafe/store/assets/screenshots/
```
