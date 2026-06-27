# GitHub Pages — WayneBuckley1980 (no git required)

If `git` fails on your Mac, upload via the browser.

## 1. Create the repo

1. Open https://github.com/new
2. Owner: **WayneBuckley1980**
3. Repository name: **dogsafe**
4. Public
5. Create repository (no README)

## 2. Upload the privacy page

1. In the new repo, click **Add file → Upload files**
2. Drag these from your Mac:
   - `~/Projects/DogSafe/docs/index.html`
3. Commit message: `Add privacy policy`
4. **Commit changes**

## 3. Enable GitHub Pages

1. Repo **Settings → Pages**
2. **Build and deployment → Source:** Deploy from a branch
3. Branch: **main** (or **master**), folder: **/ (root)**
4. Save

> If you only uploaded `index.html` at the root, use folder **/ (root)**.
> If you uploaded a `docs/` folder, use **/docs**.

## 4. Verify

After 1–2 minutes, open:

**https://waynebuckley1980.github.io/dogsafe/**

(If the repo is named `dogsafe` and `index.html` is at the site root, the URL works.)

## 5. Full project push (optional, after fixing git)

```bash
sudo xcodebuild -license accept
cd ~/Projects/DogSafe
export GITHUB_USERNAME=WayneBuckley1980
bash scripts/setup-github-pages.sh
```

Privacy URL is already set in the app to:
`https://waynebuckley1980.github.io/dogsafe/`
