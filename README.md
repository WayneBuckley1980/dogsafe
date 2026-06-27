# DogSafe

Cross-platform iOS and Android app that tells you whether it is safe to walk your dog based on weather, estimated pavement temperature, and each dog's breed, size, and age.

## Features

- Live safety verdict (`Safe` / `Caution` / `Unsafe`) for each dog
- Estimated pavement temperatures (sun, shade, grass)
- High-temperature warnings with heatstroke guidance
- Winter hazard alerts (ice, salt, frostbite risk)
- Best walk windows for the next 12–24 hours
- Multiple saved dog profiles
- GPS location or manual city search (worldwide via Open-Meteo)
- Local notifications for heat, walk windows, and condition changes

## Quick start

```bash
cd ~/Projects/DogSafe
npm install
npm start
```

Scan the QR code with **Expo Go** on your phone, or press `i` for iOS Simulator / `a` for Android Emulator.

## Scripts

| Command | Description |
|---|---|
| `npm start` | Start Expo dev server |
| `npm test` | Run safety engine unit tests |
| `npm run typecheck` | TypeScript check |
| `npm run build:android` | EAS preview build (APK) |
| `npm run build:ios` | EAS preview build (iOS) |

## Store builds (EAS)

1. Install EAS CLI: `npm install -g eas-cli`
2. Log in: `eas login`
3. Configure project: update `extra.eas.projectId` in `app.json` after `eas init`
4. Build:
   - Android APK (testing): `eas build --platform android --profile preview`
   - iOS device: `eas build --platform ios --profile preview`
   - Production: `eas build --platform all --profile production`

Background fetch and reliable push notifications require a **development build** (not Expo Go):

```bash
eas build --platform ios --profile development
eas build --platform android --profile development
```

## Privacy

Dog profiles and settings are stored locally on your device. Weather data is fetched directly from [Open-Meteo](https://open-meteo.com/) using coordinates only — no API key required.

## Disclaimer

DogSafe provides safety **estimates**, not veterinary advice. Always use the 7-second hand test on pavement before walking your dog.
