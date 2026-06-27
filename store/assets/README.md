# Store graphics — upload guide

Generated assets — blue gradient tile, rounded corners (~22% radius), soft drop shadow (Biscuit-style).

| File | Size | Use |
|------|------|-----|
| `app-store-icon-1024.png` | 1024×1024 | **Apple** App Store Connect (white canvas + shadow) |
| `play-icon-512.png` | 512×512 | **Google Play** store listing |
| `feature-graphic-1024x500.png` | 1024×500 | **Google Play** feature graphic |
| `icon-preview-512.png` | 512×512 | Preview / optional marketing |

Regenerate anytime:
```bash
npm run store:assets
```

Folder on your Mac:
```
/Users/waynebuckley/Projects/DogSafe/store/assets/
```

---

## Apple — App Store Connect

1. Open https://appstoreconnect.apple.com/apps/6783847517
2. **App Information** (left sidebar)
3. Scroll to **App Store Icon** (or **Media Manager → App Icon**)
4. Upload **`app-store-icon-1024.png`**
5. Save

> The icon inside the installed app comes from your build. This 1024×1024 image is for the store listing only.

---

## Google Play — Store listing

1. Open https://play.google.com/console → **DogSafe**
2. **Grow → Store presence → Main store listing**
   (or **Set up your store listing** from the dashboard)
3. Upload:
   - **App icon** → `play-icon-512.png`
   - **Feature graphic** → `feature-graphic-1024x500.png`
4. Save

---

## Screenshots (still required separately)

Stores also need phone screenshots from the running app (Home, Walk Times, etc.). Icons alone are not enough for review.
