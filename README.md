# Biodata Sender – Personal WhatsApp PWA

A lightweight, mobile-first Progressive Web Application (PWA) built with React and Vite to quickly share your predefined matrimonial biodata and photograph over WhatsApp with a single tap.

Completely **serverless, database-less, and 100% free of cost**.

---

## Features

- **Mobile-First & Installable PWA**: Install directly onto your Android phone via Chrome / Edge as a native standalone app.
- **Instant WhatsApp Pre-fill**: Uses official WhatsApp Click-to-Chat (`https://wa.me/{number}?text={encodedBiodata}`) to open WhatsApp directly with the recipient's chat and prewritten biodata.
- **Google Drive Photo Integration**: Displays your sister's predefined photograph from Google Drive.
- **Download & Web Share API**: One-tap download to device gallery, or direct system share to WhatsApp.
- **Persistent Local Storage**: Biodata, Google Drive link, and country code are stored locally on your device in `localStorage`.
- **Pre-send Quick Edit**: Edit the biodata message temporarily before opening WhatsApp without altering your saved template.
- **Offline Capable**: PWA service worker caches core assets for instant loading.

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

Open the displayed local URL (e.g. `http://localhost:5173`) in your browser or phone browser on the same Wi-Fi network.

### 3. Build for Production

```bash
npm run build
```

Generates production-ready static assets and service worker in the `dist/` directory.

---

## Google Drive Photograph Setup

To display and download your sister's photograph from Google Drive:

1. Upload the photograph to your **Google Drive**.
2. Right-click the photo and select **Share** &rarr; **Share**.
3. Under **General access**, change the setting to **"Anyone with the link"** (set role to **Viewer**).
4. Click **Copy link**.
5. In the Biodata Sender app, tap the **Settings** icon in the top right, paste the copied link (or the File ID) into the **Google Drive Photograph URL** field, and tap **Save Settings**.

---

## Installing on Android (PWA)

1. Open the deployed URL (or local network IP) in **Google Chrome** on your Android phone.
2. Tap the three dots menu (**⋮**) in Chrome.
3. Tap **"Install app"** or **"Add to Home screen"**.
4. The Biodata Sender icon will appear on your phone's home screen and app drawer, opening full-screen like a native app.

---

## Daily Workflow

1. Open **Biodata Sender** on your phone.
2. Enter the recipient's 10-digit WhatsApp number (defaults to `+91`).
3. Tap **Download Photo** (or preview it).
4. Tap the green **Open WhatsApp** button.
5. WhatsApp opens with the recipient and prefilled matrimonial biodata text.
6. Attach the photo from your gallery and tap **Send** in WhatsApp.

---

## Free Deployment Options

Deploy with zero ongoing costs ($0 / month forever) to any static hosting provider:

- **Vercel**: Run `vercel` or link your GitHub repository.
- **Netlify**: Drag and drop the `dist/` folder or connect Git.
- **Cloudflare Pages**: Connect Git repository with build command `npm run build` and output directory `dist`.
- **GitHub Pages**: Deploy static build artifacts.
