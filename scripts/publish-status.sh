#!/usr/bin/env bash
# Run each phase manually — some steps need your browser login.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "╔══════════════════════════════════════════════════════════╗"
echo "║  DogSafe Store Publish — £2.99                           ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""
echo "Email: wayne.buckley@hotmail.co.uk"
echo "Bundle: com.dogsafe.app"
echo ""
echo "Full guide: store/PUBLISH_CHECKLIST.md"
echo ""

if ! npx eas whoami &>/dev/null; then
  echo "STEP 1: Log in to Expo"
  echo "  npx eas login"
  echo ""
fi

if grep -q "REPLACE_AFTER_EAS_INIT" app.json 2>/dev/null; then
  echo "STEP 2: Link project to Expo"
  echo "  npx eas init"
  echo ""
fi

if grep -qE "YOUR_GITHUB_USERNAME|REPLACE_WITH_YOUR_DOMAIN" src/constants/store.ts 2>/dev/null; then
  echo "STEP 3: Host privacy policy (GitHub Pages)"
  echo "  Push docs/ folder to GitHub → enable Pages → update privacyPolicyUrl"
  echo "  See store/PUBLISH_CHECKLIST.md Phase 1B"
  echo ""
fi

if [ ! -f google-service-account.json ]; then
  echo "STEP 4: Google Play service account"
  echo "  See store/GOOGLE_PLAY_SETUP.txt"
  echo ""
fi

if grep -q "REPLACE_WITH_ASC_APP_ID" eas.json 2>/dev/null; then
  echo "STEP 5: Create app in App Store Connect"
  echo "  See store/APPLE_APP_STORE_STEPS.txt → set ascAppId in eas.json"
  echo ""
fi

echo "STEP 6: Production builds"
echo "  npm run build:production"
echo ""
echo "STEP 7: Submit"
echo "  npm run submit:ios"
echo "  npm run submit:android"
echo ""
echo "STEP 8: Set price £2.99 in both store consoles (see listing-metadata.json)"
