# Khata Boli

Voice-first udhaar ledger for Indian kirana shops. Installable PWA: React 18 + Vite 5 (plain JavaScript), Tailwind CSS v3, Dexie (IndexedDB), Web Speech API.

## Setup

```bash
npm install
```

## Scripts

| Command           | Purpose                              |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start dev server (Vite, HMR)         |
| `npm run build`   | Production build → `dist/`           |
| `npm run preview` | Preview the production build locally |
| `npm test`        | Run all Vitest tests                 |

## Deployment

### Vercel

- **Build command:** `npm run build`
- **Output directory:** `dist`
- Push to GitHub and import in Vercel. It auto-detects Vite.

### Netlify

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- Push to GitHub and import in Netlify, or use `netlify deploy --prod --dir=dist`.

> [!IMPORTANT]
> **HTTPS is required** for the microphone (Web Speech API). `localhost` works for development, but any deployed URL must use HTTPS.

## Chrome on Android & Microphone

The Web Speech API works best on **Chrome for Android**. The mic requires internet (Chrome sends audio to Google for recognition). On iOS, Safari has limited Speech API support — use the manual entry or typed test box as fallback.

To install the PWA: open the app in Chrome → three-dot menu → "Add to Home screen" or "Install app".

## Demo Phrases

Tap the mic button (or type in the test box), then say:

- **Credit:** `Suresh Kumar ne 340 rupaye ka saman liya, udhaar`
- **Payment:** `Ramesh ne paanch sau diye`
- **Balance:** `Sunita Devi ka kitna baaki hai`
- **Ambiguous name:** `Suresh ne do sau udhaar liya` → app asks which Suresh
- **Confirm/cancel:** Say `haan` to confirm, `nahi` to cancel
- **Undo:** `pichla hatao`
- **Reminder:** `reminder bhejo`

Hindi words for numbers work: `teen sau chalis` (340), `dhai sau` (250), `ek hazaar` (1000).

## Features

- 🎙️ Voice-first entry with Hindi and English
- 📋 Onboarding screen on first run (mic permission, demo phrases)
- ⚙️ Settings: voice language, speed (0.8/1/1.2), auto-save-after-silence, reset demo data, CSV export
- 🔒 Amounts above ₹50,000 require an extra confirmation step
- 💬 Reminder messages respect each customer's language (hi/en)
- ♿ Aria-labels on all icon-only controls, visible keyboard focus ring
- 📱 Installable PWA with offline app shell
- 📐 Mobile-first responsive layout: single column → centred → two panes

## Project Structure

```
src/
├── voice/        # numberParser, intentParser, nameMatcher, dialogManager, speak, useSpeechRecognition
├── data/         # Dexie DB, demo data
├── screens/      # Onboarding, Settings, CustomerDetail, Reminders
├── components/   # ConfirmCard, ManualEntry, MicButton
├── utils/        # messages (inr, dateStr, reminderText, waLink)
├── styles/       # Tailwind entry (index.css)
├── App.jsx
└── main.jsx
```
