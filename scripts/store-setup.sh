#!/usr/bin/env bash
# Run after: npm install -g eas-cli && eas login
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> Linking project to Expo (creates real projectId in app.json)"
eas init --id

echo ""
echo "==> Production builds (cloud — no Xcode required on your Mac)"
echo "    eas build --platform ios --profile production"
echo "    eas build --platform android --profile production"
echo ""
echo "==> After builds succeed, submit to stores:"
echo "    eas submit --platform ios --profile production --latest"
echo "    eas submit --platform android --profile production --latest"
echo ""
echo "Before submitting:"
echo "  1. Host store/privacy-policy.html and set URL in src/constants/store.ts"
echo "  2. Create app in App Store Connect (bundle: com.dogsafe.app)"
echo "  3. Create app in Google Play Console (package: com.dogsafe.app)"
echo "  4. Add google-service-account.json (see store/GOOGLE_PLAY_SETUP.txt)"
echo "  5. Update eas.json with your Apple ID and ASC App ID"
