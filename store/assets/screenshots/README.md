# Store screenshots

Phone screenshots for App Store and Google Play upload.

## Folders

| Folder | Size | Platform |
|--------|------|----------|
| `ios-6.7/` | 1290 × 2796 | **Apple** — iPhone 6.7" display (required) |
| `ios-6.5/` | 1242 × 2688 | **Apple** — iPhone 6.5" display (required) |
| `ios-ipad-13/` | 2064 × 2752 | **Apple** — iPad 13" display (required when `supportsTablet: true`) |
| `android/` | 1080 × 1920 | **Google Play** phone screenshots |

Each folder contains 4 screens:
- `01-home.png` — Safety verdict
- `02-walk-times.png` — Walk windows
- `03-dogs.png` — Dog profiles
- `04-settings.png` — Settings

## Regenerate

```bash
npm run store:screenshots
```

## Upload

### Apple App Store Connect
1. https://appstoreconnect.apple.com/apps/6783847517
2. Version **1.0** → **Screenshots**
3. **iPhone 6.7" Display** → upload all 4 from `ios-6.7/`
4. **iPhone 6.5" Display** → upload all 4 from `ios-6.5/`
5. **iPad 13" Display** → upload all 4 from `ios-ipad-13/` (Media Manager → iPad → 13" Display)

### Google Play Console
1. **Main store listing** → **Phone screenshots**
2. Upload all 4 from `android/` (minimum 2 required)

Path on your Mac:
```
/Users/waynebuckley/Projects/DogSafe/store/assets/screenshots/
```
