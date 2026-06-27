# DogSafe — Publish checklist (£2.99)

Complete these steps in order. Your email everywhere: **wayne.buckley@hotmail.co.uk**

---

## Phase 1 — One-time setup (≈30 min)

### A. Expo / EAS (Terminal on your Mac)

```bash
cd ~/Projects/DogSafe
npx eas login          # use wayne.buckley@hotmail.co.uk
npx eas init           # links project → updates app.json projectId
```

### B. Privacy policy URL (required by both stores)

**Option 1 — GitHub Pages (free, recommended)**

1. Create a GitHub repo named `dogsafe` (public)
2. Push this project (or at least the `docs/` folder)
3. GitHub → repo **Settings → Pages → Source: Deploy from branch `main` / folder `/docs`**
4. Your URL will be: `https://YOUR_GITHUB_USERNAME.github.io/dogsafe/`
5. Update these files with that URL:
   - `src/constants/store.ts` → `privacyPolicyUrl`
   - `app.json` → `extra.privacyPolicyUrl`
   - `store/listing-metadata.json` → `privacyPolicyUrl`

**Option 2 — Any web host**  
Upload `store/privacy-policy.html` and use the HTTPS link.

### C. Google Play service account

Follow `store/GOOGLE_PLAY_SETUP.txt` → save `google-service-account.json` in project root.

---

## Phase 2 — Create store listings (≈45 min)

### Apple App Store Connect

Follow `store/APPLE_APP_STORE_STEPS.txt`

Key values:
- **Bundle ID:** `com.dogsafe.app`
- **Price:** £2.99 (Paid app)
- **Privacy policy URL:** (from Phase 1B)
- **Category:** Weather or Lifestyle

After creating the app, copy the **Apple ID** (numeric, e.g. `6751234567`) into `eas.json` → `ascAppId`

Remove or fill `appleTeamId` in `eas.json` if EAS asks (optional — EAS often detects your team after login).

### Google Play Console

Follow `store/PLAY_STORE_STEPS.txt`

Key values:
- **Package:** `com.dogsafe.app`
- **Price:** £2.99
- **Privacy policy URL:** (from Phase 1B)

---

## Phase 3 — Build production apps (≈20 min, cloud)

```bash
cd ~/Projects/DogSafe
npm run build:production
```

Or separately:
```bash
npm run build:production:ios
npm run build:production:android
```

Install builds on your phone from EAS links and test before submitting.

---

## Phase 4 — Submit to stores

```bash
npm run submit:ios
npm run submit:android
```

Android first release uses **internal testing** track in `eas.json`. After testing, change `"track": "internal"` to `"production"` and submit again.

---

## Phase 5 — Review & release

| Store | Review time | Set price |
|-------|-------------|-----------|
| Apple | 1–3 days | App Store Connect → Pricing → **£2.99** |
| Google | Hours–days | Play Console → Monetize → **£2.99** |

---

## Copy-paste store text

See `store/listing-metadata.json` for descriptions and keywords.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `eas: command not found` | `npm install` in project, use `npx eas` |
| Xcode license error | Not needed for EAS cloud builds |
| Tunnel / QR issues | Use `npm start` in Terminal.app |
| Submit fails ASC ID | Create app in App Store Connect first, set `ascAppId` |
| Android submit fails | Add `google-service-account.json` |

Support: wayne.buckley@hotmail.co.uk
