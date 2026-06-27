# Do this now — DogSafe publish (£2.99)

Your **email** (`wayne.buckley@hotmail.co.uk`) is used for Apple/Google accounts.
Your **GitHub username** is different — it appears in your profile URL: `github.com/YOURNAME`.

---

## Step 0 — Fix git on your Mac (one time)

Git currently fails because the Xcode license is not accepted. In **Terminal.app**:

```bash
sudo xcodebuild -license accept
```

---

## Step 1 — GitHub Pages (privacy policy)

1. Go to https://github.com/new
2. Repository name: **dogsafe** (public)
3. Do **not** add README (we push from your Mac)
4. Create repository

Then in Terminal:

```bash
cd ~/Projects/DogSafe
export GITHUB_USERNAME=WayneBuckley1980   # your login
bash scripts/setup-github-pages.sh
```

5. On GitHub: **Settings → Pages → Branch `main` → Folder `/docs` → Save**
6. Wait ~2 minutes. Open: `https://YOUR_GITHUB_LOGIN.github.io/dogsafe/`

Or set URL only (if repo already exists):

```bash
GITHUB_USERNAME=YOUR_GITHUB_LOGIN bash scripts/set-privacy-url.sh
```

---

## Step 2 — Expo / EAS

```bash
cd ~/Projects/DogSafe
npx eas login
npx eas init
```

---

## Step 3 — App Store Connect (£2.99)

Follow `store/APPLE_APP_STORE_STEPS.txt`

After creating the app, edit `eas.json` and replace `REPLACE_WITH_ASC_APP_ID` with the numeric Apple ID.

---

## Step 4 — Google Play (£2.99)

Follow `store/PLAY_STORE_STEPS.txt` and `store/GOOGLE_PLAY_SETUP.txt`

Save `google-service-account.json` in the project root.

---

## Step 5 — Build & submit

```bash
npm run build:production
npm run submit:ios
npm run submit:android
```

Check progress anytime: `npm run publish:status`
