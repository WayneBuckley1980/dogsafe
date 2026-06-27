#!/usr/bin/env bash
# Set privacy policy URL across the project.
# Usage: GITHUB_USERNAME=yourname bash scripts/set-privacy-url.sh
set -euo pipefail
cd "$(dirname "$0")/.."

USER="${GITHUB_USERNAME:-}"
if [ -z "$USER" ]; then
  echo "Usage: GITHUB_USERNAME=your-github-login bash scripts/set-privacy-url.sh"
  echo ""
  echo "Find your login at github.com → profile icon → Your profile (top of page)."
  echo "It is NOT your email — e.g. 'waynebuckley' not 'wayne.buckley@hotmail.co.uk'."
  exit 1
fi

URL="https://${USER}.github.io/dogsafe/"

echo "Setting privacy URL to: $URL"

# macOS sed
if [[ "$OSTYPE" == darwin"* ]]; then
  sed -i '' "s|https://YOUR_GITHUB_USERNAME.github.io/dogsafe/|${URL}|g" src/constants/store.ts
  sed -i '' "s|https://YOUR_GITHUB_USERNAME.github.io/dogsafe/|${URL}|g" app.json
  sed -i '' "s|https://YOUR_GITHUB_USERNAME.github.io/dogsafe/|${URL}|g" store/listing-metadata.json
else
  sed -i "s|https://YOUR_GITHUB_USERNAME.github.io/dogsafe/|${URL}|g" src/constants/store.ts
  sed -i "s|https://YOUR_GITHUB_USERNAME.github.io/dogsafe/|${URL}|g" app.json
  sed -i "s|https://YOUR_GITHUB_USERNAME.github.io/dogsafe/|${URL}|g" store/listing-metadata.json
fi

echo "Done. Enable GitHub Pages: repo Settings → Pages → branch main → folder /docs"
