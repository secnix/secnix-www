# Secnix Systems (`secnix-www`)

Public website for **Secnix Systems Limited** (Registered in England and Wales No. 07320100, VAT No. 156814004), built with Astro 5, Tailwind CSS v4, and Cloudflare Workers.

## Features
- **Public Routes:** Overview (`/`), Distributed Systems Roadmap (`/roadmap`), Platforms (`/platforms`), and Engineering Notes (`/notes`).
- **Light & Dark Mode with Safari 27.3 Fix:** Implements `color-scheme: only light`, pre-paint `<meta name="color-scheme">` sync, `<meta name="darkreader-lock" />`, and `pageshow` bfcache synchronization.
- **Local Currency & Tax Transparency:** Client-side `AUD / GBP / USD / EUR` display for Secnix Bylined with explicit usage fees and UK VAT / EU VAT / AU GST notices.
- **Edge Contact API:** `POST /api/contact` runs on Cloudflare Workers and supports Resend delivery via Worker secrets.

## Local Development

```bash
npm install
npm run dev
```

## Preview & Deploy on Cloudflare Workers

```bash
npm run preview
npm run deploy
```

Optional Worker secrets (store in `.dev.vars` locally or via `wrangler secret put`):
- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
