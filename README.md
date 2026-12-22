# Precision Level

A precision spirit level app built with HTML/CSS/JS and packaged as an Android APK using Capacitor.

## Files in this repo

| File | Purpose |
|------|---------|
| `www/index.html` | The full app |
| `icon.png` | App icon (1024×1024 PNG) — place in root folder |
| `capacitor.config.json` | Capacitor app config |
| `package.json` | Node dependencies |
| `.github/workflows/build.yml` | GitHub Actions — auto builds APK on every push |

## How to get your APK

1. **Push this repo to GitHub**
2. Go to **Actions** tab
3. The build runs automatically — takes ~3–5 minutes
4. When done, click the run → scroll to **Artifacts** → download `precision-level-debug-X`
5. Unzip and install the `.apk` on your Android device

> Enable "Install from unknown sources" on your phone first (Settings → Security).

## App icon

Place a **1024×1024 PNG** named `icon.png` in the **root** of the repo (same folder as `package.json`).  
The build will auto-generate all Android icon sizes from it.

## Change app ID

Edit `capacitor.config.json` → `appId` if you want a custom package name  
(e.g. `com.yourname.level`).
