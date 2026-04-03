# AIReminder: Privacy-First, On-Device AI Assisant

AIReminder is a fully client-side, zero-backend reminder application built for maximum privacy and performance. Using on-device NLP (Chrono.js), multi-language voice recognition, and local-only encryption (TweetNaCl.js), your data never leaves your device.

## Key Features

*   **🔒 Zero Backend**: No servers, no databases, no tracking. All data is stored in your device's IndexedDB (Web) or SQLite (Native).
*   **🤖 On-Device AI**: Smart time parsing via Chrono.js and custom category inference allows natural language input.
*   **🎙️ Multi-Language Voice**: Hands-free reminder creation using the native WebSpeech or Expo speech engines.
*   **🛡️ Encrypted Privacy**: Local fingerprinting and phone-hash encryption ensures your reminders are safe even if your device is compromised.
*   **📱 Universal (PWA + Native)**: Optimized for Pakistan & South Asia with 100% offline-first functionality and local push notifications.
*   **🔔 System Alerts**: Integrated with `expo-notifications` for native system sounds and background alerts.

## Tech Stack

- **Framework**: Expo (SDK 52) / React 18
- **Storage**: Dexie (IndexedDB) + Expo SQLite
- **AI/NLP**: Chrono-node + Keyword Heuristics
- **Security**: TweetNaCl.js + Expo Crypto
- **UI**: NativeWind (Tailwind CSS) + Lucide Icons

## Getting Started

### 1. Installation
```bash
npm install
```

### 2. Development
**Start the Expo server:**
```bash
npx expo start
```
- Press `a` for Android Emulator
- Press `w` for Web (PWA)
- Press `i` for iOS Simulator

### 3. Deployment
The web version is optimized for **Vercel** deployment:
```bash
npx expo export --platform web
# Then upload the 'dist' folder or use Vercel CLI
```

## Security & Auth

This app uses a **Local-First Authentication** model. 
1. Your **Phone Number** is used to generate a unique local identity.
2. Your **Device Fingerprint** ensures only this hardware can decrypt the data.
3. A **Symmetric Key** (TweetNaCl) is derived from these inputs to encrypt all reminder text before it hits the local storage.

---
Crafted for Privacy by the AIReminder Team.
