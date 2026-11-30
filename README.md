# Khata Boli

**A voice-first udhaar (credit) ledger for Indian kirana shops.**

Khata Boli replaces the paper notebook. The shopkeeper speaks an entry in Hindi, Hinglish, Tamil or English. The app understands the customer, amount and type, reads it back, and saves it only after confirmation. It is an installable, offline-capable Progressive Web App with no backend and no account.

> Built for the Scaler x Wispr Flow *Build for Bharat* challenge. Theme: Livelihoods and small business.

---

## Table of Contents

- [Features](#features)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [Usage and Demo Phrases](#usage-and-demo-phrases)
- [Project Structure](#project-structure)
- [Data Model and Privacy](#data-model-and-privacy)
- [Browser Support](#browser-support)
- [Deployment](#deployment)
- [Testing](#testing)
- [Known Limitations](#known-limitations)

---

## Features

**Voice ledger**
- Record credit (udhaar) and payment (jama) by speaking naturally, including mixed Hindi and English in one sentence.
- Balance queries by voice, for example *"Suresh ka kitna baaki hai"*.
- Numbers understood as digits, Hindi words, English words or mixed forms (`teen sau chalis`, `dhai sau`, `2 hazaar`).
- Spoken and on-screen read-back before anything is saved. Nothing is written to the ledger without confirmation.
- Text-to-speech replies in the selected language, with adjustable voice speed.

**Safety and error handling**
- Clarification when the amount is unclear, when two customers share a name, or when the name is new.
- Extra confirmation for amounts above ₹50,000.
- Duplicate-entry warning for an identical entry made within 30 seconds.
- A 10 second confirmation window; with no clear answer the entry is discarded.
- Manual entry (customer picker, amount, credit or payment) opens automatically after two failed voice attempts, or if the microphone or speech API is unavailable.

**Ledger management**
- Customer list with balances, last entry date, search, and sorting by highest balance, recent activity or name.
- Customer detail page with full history and running balance.
- Undo the last entry, delete individual entries, rename or delete customers, with restore from Settings.
- Optional auto-removal of a customer once their balance reaches zero.
- WhatsApp reminders through `wa.me` links, with a polite message in the customer's language.
- CSV export of the ledger.

**Languages**
- Interface, voice prompts and speech recognition in **English, Hindi (हिन्दी), Hinglish and Tamil (தமிழ்)**.
- Customer names are displayed in the script of the selected language where a translation is stored (for example *Suresh Kumar*, *सुरेश कुमार*, *சுரேஷ் குமார்*).

**Experience**
- Installable PWA with offline access to existing data.
- Responsive layout: single column on phones, centred column on tablets, two panes on desktop.
- First-run onboarding, demo data with a reset button, dark and light modes, large-text option, labelled controls and visible focus states.

---

## How It Works

```
Speech (mic)
   │  Web Speech API
   ▼
Transcript ──► intentParser ──► numberParser ──► nameMatcher
                                                    │
                                                    ▼
                                             dialogManager
                          (clarify name / clarify amount / confirm / save)
                                                    │
                                   ┌────────────────┴───────────────┐
                                   ▼                                ▼
                      Text-to-speech read-back          Dexie (IndexedDB) on confirm
```

The parser is rule-based, so it is fast, works without any API key and behaves predictably in a demo. Fuzzy matching handles honorifics (bhaiya, ji, sahab), filler words and spelling variants of the same name.

The dialog manager is a small state machine: `IDLE`, `CONFIRM`, `CLARIFY_NAME`, `CLARIFY_AMOUNT`, `HIGH_AMOUNT`, `DUP_CONFIRM` and `DELETE_CONFIRM`.

---

## Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | React 18 with Vite 5 (plain JavaScript, JSX) |
| Styling | Tailwind CSS 3, mobile-first |
| Speech to text | Web Speech API (`SpeechRecognition`) |
| Text to speech | `speechSynthesis` |
| Parsing | Custom rule-based intent, number and fuzzy-name parsers |
| Storage | Dexie (IndexedDB), on-device only |
| PWA | `vite-plugin-pwa` (manifest and service worker) |
| Reminders | `wa.me` deep links |
| Tests | Vitest |

There is no server component. All data stays in the browser.

---

## Getting Started

**Prerequisites:** Node.js 18 or later and npm.

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open the printed local URL. `localhost` is treated as a secure origin, so the microphone works in development. To test on a phone, use the network URL printed by Vite, but note that the microphone requires **HTTPS** on any non-localhost address. A deployed build is the easiest way to test on a real device.

No environment variables are required.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the Vitest suite once |

---

## Usage and Demo Phrases

On first launch the app seeds five demo customers. Tap the mic (or use the **Type to test** box) and try:

| Intent | Example phrase |
| --- | --- |
| Add credit | `Suresh Kumar ne 340 rupaye ka saman liya, udhaar` |
| Record payment | `Ramesh ne paanch sau diye` |
| Balance query | `Sunita Devi ka kitna baaki hai` |
| Ambiguous name | `Suresh ne do sau udhaar liya` (the app asks which Suresh) |
| Confirm or cancel | `haan` / `nahi` (or the on-screen buttons) |
| Undo | `pichla hatao` |
| Reminders | `sabko reminder bhejo` |

Number examples: `teen sau chalis` (340), `dhai sau` (250), `sawa sau` (125), `dedh sau` (150), `ek hazaar` (1000).

Use **Settings → Reset demo data** to restore the original sample ledger.

---

## Project Structure

```
khata-boli/
├── public/                  # PWA icons
├── src/
│   ├── App.jsx              # Home screen, dialog wiring, layout
│   ├── main.jsx
│   ├── components/          # ConfirmCard, ManualEntry, MicButton
│   ├── screens/             # Onboarding, CustomerDetail, Reminders, Settings
│   ├── voice/               # intentParser, numberParser, nameMatcher,
│   │                        # dialogManager, speak, useSpeechRecognition
│   │   └── __tests__/
│   ├── data/                # db.js (Dexie), demoData.js
│   ├── i18n/                # en, hi, hinglish, ta string tables
│   ├── utils/               # messages.js, localizedName.js
│   └── styles/              # Tailwind entry (index.css)
├── index.html
├── vite.config.js           # Vite and PWA manifest configuration
├── tailwind.config.js
└── package.json
```

---

## Data Model and Privacy

Data is stored locally in IndexedDB through Dexie.

- **Customer:** `id`, `name`, `aliases` (names in other scripts), `phone`, `language`, `createdAt`, `deletedAt`
- **Entry:** `id`, `customerId`, `type` (`credit` or `payment`), `amount`, `source` (`voice`, `manual` or `demo`), `createdAt`, `undone`, `deletedAt`

A customer's balance is the sum of credits minus the sum of payments, excluding undone and deleted entries.

The spoken sentence is never saved. App preferences (language, voice speed, toggles) are kept in `localStorage`. Because data lives only on the device, clearing browser data erases the ledger, and the ledger is not shared between devices. Use **CSV export** for backups.

---

## Browser Support

| Browser | Support |
| --- | --- |
| Chrome on Android | Primary target. Full voice support and installable. |
| Chrome on desktop | Supported. |
| Safari (iOS and macOS) | Partial speech support. Use manual entry or the typed test box. |

Chrome sends audio to Google for recognition, so **voice input needs an internet connection**. The ledger itself keeps working offline, and a banner explains when voice is unavailable.

To install on Android: open the app in Chrome, then use the menu and choose **Add to Home screen** or **Install app**.

---

## Deployment

The build output is static, so any static host works.

**Vercel**
1. Push the repository to GitHub and import it in Vercel.
2. Build command: `npm run build`. Output directory: `dist`.

**Netlify**
1. Push to GitHub and import in Netlify, or run `netlify deploy --prod --dir=dist`.
2. Build command: `npm run build`. Publish directory: `dist`.

> **HTTPS is required** for microphone access on deployed URLs. Vercel and Netlify provide it by default. After deploying, test the microphone and the install flow on a real phone.

---

## Testing

```bash
npm test
```

The suite covers the number parser (digits, Hindi words, English words, mixed forms), the intent parser, fuzzy name matching, the dialog state machine and the i18n string tables.

Manual checklist before a release:
- Credit and payment entries in Hindi, Hinglish and English
- Ambiguous name, unknown name and unclear amount
- Microphone permission denied and unsupported browser
- Undo, balance query and reminders
- Switching language and checking customer names across screens
- Install to home screen on Android Chrome
- Layout at 360px, 768px and 1280px widths

---

## Known Limitations

- Speech accuracy depends on the browser's recognizer, the accent and background noise. The confirmation step and manual fallback exist for this reason.
- Customers created by voice have a single name as spoken. Translations of a name into other scripts exist only for the demo customers or names that have stored aliases.
- Data is local to one device. There are no accounts, cloud sync or real payments.
- Out of scope for the prototype: inventory, billing, GST, UPI integration and additional Indian languages.

---

## Future Work

- Optional server-side speech-to-text (for example Whisper or Sarvam) for better accent and noise handling
- Marathi, Telugu and other Indian languages
- Optional cloud backup and multi-device sync
