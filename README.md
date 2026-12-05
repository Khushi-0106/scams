# TRUSTBREAK AI

**Is this message a scam? Check before you pay or share anything.**

Built for **PromptWars x Quad Bengaluru — Fraud Shield**, focused on **THE HOOK** stage of scams—spotting the pressure tactics and stopping harmful decisions before money or codes are shared.

---

## Works Without an API Key

TRUSTBREAK AI works completely out of the box **with no `GEMINI_API_KEY` required**:

- **On-device rule engine (`server/ruleEngine.ts`)**: Checks any pasted SMS, WhatsApp message, email, or call notes for India-specific scam-hook signals (authority impersonation, digital arrest, bank/KYC blocks, OTP/PIN/screen-share requests, money/fee demands, urgency, threats, secrecy/isolation, family emergency hooks, too-good-to-be-true job/task offers, and suspicious links/UPI handles).
- **Honest labeling**: Results clearly show `Analysed by: On-device rule engine` when using offline rules, or `Analysed by: Gemini AI` when live Gemini is active.
- **Screenshot note**: Reading text from uploaded screenshots requires AI mode (`GEMINI_API_KEY`). Without a key, the app asks the user to paste the message text instead.

### Optional: Enable Gemini AI Mode

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Add your server-side key in `.env`:
   ```env
   GEMINI_API_KEY=your_google_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   PORT=3001
   ```
   If Gemini fails or times out (8 seconds), the server automatically falls back to the on-device rule engine.

---

## Local Development

```bash
npm install
npm run dev
```

- Web app: `http://localhost:5173`
- API server: `http://localhost:3001` (proxied at `/api`)

## Tests & Build

```bash
npm test
npm run build
```

## Deployment (Vercel)

`vercel.json` routes `/api/*` to the serverless functions in `api/` (`api/analyze.ts`, `api/health.ts`, `api/demos.ts`) and serves the Vite build from `dist/`. It works on Vercel with **no environment variables set** (using the on-device rule engine), or with `GEMINI_API_KEY` set in Vercel Project Settings for AI + screenshot mode.
