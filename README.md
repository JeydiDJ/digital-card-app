# Digi Card

Digi Card is a mobile-first digital business card app built with React, TypeScript, Vite, and Capacitor. It lets you create a wallet of branded QR cards for your social profiles, website, and contact details, then share them full-screen or export them as images.

## What it does

- Create digital cards for LinkedIn, Instagram, Facebook, TikTok, GitHub, Website, and Contact
- Generate QR codes for each card, including a vCard-style contact card
- Upload a profile photo and adjust framing inside the app
- Choose which cards appear in the wallet
- Export and import backups as JSON
- Save everything locally on-device
- Install as a PWA in the browser
- Ship as an Android app with Capacitor

## Tech stack

- React 19
- TypeScript
- Vite
- `vite-plugin-pwa`
- Capacitor Android
- `qrcode.react`

## Included APK

An Android build is included in the project root:

- [`digi-card.apk`](/D:/Passion%20Projects/Jonathan%20Cards%20App/personal-cards-app/digi-card.apk)

You can install that APK directly on an Android device for quick testing or demo use.

## Local development

### Requirements

- Node.js 20+
- npm
- Android Studio if you want to run or rebuild the native Android app

### Install dependencies

```bash
npm install
```

### Start the web app

```bash
npm run dev
```

### Build production web assets

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## Android workflow

The project already contains an `android/` Capacitor app.

### Sync web assets into Android

```bash
npx cap sync android
```

### Open the Android project

```bash
npx cap open android
```

From Android Studio you can run the app on an emulator/device or create a signed APK/AAB.

## How the app is organized

```text
src/
  components/   UI panels for wallet, editor, and preview
  hooks/        App state and persistence logic
  data/         Card templates and theme definitions
  utils/        QR/link/download helpers
android/        Capacitor Android project
public/         PWA icons and static assets
```

## Key behavior

- Card data is stored in `localStorage`
- Appearance mode supports `light`, `dark`, and `auto`
- PWA support is enabled with offline-friendly caching
- Backup export creates a JSON file you can re-import later
- The contact card uses your saved profile details to generate a scannable contact QR

## Project identity

- App name: `Digi Card`
- Capacitor app id: `com.digicard.app`

## Notes

- Browser/app storage clearing will remove saved local data unless you exported a backup
- The included APK is convenient for testing, but for store release you should rebuild and sign a fresh production artifact
