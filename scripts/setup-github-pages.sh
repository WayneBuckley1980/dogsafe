#!/usr/bin/env bash
# Push DogSafe to GitHub and enable Pages on docs/
# Prerequisites: GitHub account, repo created at github.com/new named "dogsafe"
set -euo pipefail
cd "$(dirname "$0")/.."

USER="${GITHUB_USERNAME:-}"
if [ -z "$USER" ]; then
  echo "Set your GitHub login (not email):"
  echo "  export GITHUB_USERNAME=yourname"
  exit 1
fi

REMOTE="https://github.com/${USER}/dogsafe.git"
echo "Remote: $REMOTE"
echo ""

if ! git rev-parse --git-dir &>/dev/null; then
  echo "Initializing git..."
  git init
  git branch -M main
fi

git add -A
git status

if ! git diff --cached --quiet 2>/dev/null || [ -n "$(git status -s)" ]; then
  git commit -m "DogSafe v1.0 — store publish prep" || true
fi

if git remote get-url origin &>/dev/null; then
  git remote set-url origin "$REMOTE"
else
  git remote add origin "$REMOTE"
fi

echo ""
echo "Pushing to GitHub (you may be asked to sign in)..."
git push -u origin main

bash scripts/set-privacy-url.sh

echo ""
echo "Next: GitHub.com → ${USER}/dogsafe → Settings → Pages"
echo "  Source: Deploy from branch → main → /docs"
echo "  Privacy URL: https://waynebuckley1980.github.io/dogsafe/"
