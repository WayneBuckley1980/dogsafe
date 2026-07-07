# Store screenshots

Phone screenshots for App Store and Google Play upload.

## Folders

| Folder | Size | Platform |
|--------|------|----------|
| `ios-6.7/` | 1290 × 2796 | **Apple** — iPhone 6.7" display (required) |
| `ios-6.5/` | 1242 × 2688 | **Apple** — iPhone 6.5" display (required) |
| `ios-ipad-13/` | 2064 × 2752 | **Apple** — iPad 13" display (required when `supportsTablet: true`) |
| `android/` | 1080 × 1920 | **Google Play** phone screenshots |

Each folder contains **5 screens** (v1.0.3):

| File | Shows |
|------|--------|
| `01-home.png` | Streak bar, household verdict, dogs above conditions, °F |
| `02-walk-times.png` | Weather alerts, 24-hour grid, walk windows |
| `03-walk-log.png` | Walk log with notes |
| `04-dogs.png` | Dog profiles + home screen widget preview |
| `05-settings.png` | 12/24hr clock, °C/°F, multi-surface, indoor activities |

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
2. Version **1.0.3** → **Screenshots**
3. **iPhone 6.7" Display** → upload all 5 from `ios-6.7/`
4. **iPhone 6.5" Display** → upload all 5 from `ios-6.5/`
5. **iPad 13" Display** → upload all 5 from `ios-ipad-13/`

### Google Play Console
1. **Main store listing** → **Phone screenshots**
2. Upload all 5 from `android/` (minimum 2 required)

Path on your Mac:

```
/Users/waynebuckley/Projects/DogSafe/store/assets/screenshots/
```
