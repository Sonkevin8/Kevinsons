# Kevinsons Ltd Website

Marketing website + admin content editor backed by Supabase.

## Local Development

Install dependencies:

```bash
npm install
```

Create env file:

```bash
cp .env.example .env
```

Set values in `.env`:

```bash
REACT_APP_SUPABASE_URL=your-supabase-url
REACT_APP_SUPABASE_ANON_KEY=your-supabase-anon-key
RESEND_API_KEY=your-resend-api-key
QUOTE_FROM_EMAIL=Kevinsons <onboarding@resend.dev>
QUOTE_TO_EMAIL=mail@kevinsonsltd.co.nz
```

`QUOTE_FROM_EMAIL` must be a verified sender/domain in Resend before production use.

Start dev server:

```bash
npm start
```

Build for production:

```bash
npm run build
```

## Deploy To Vercel

This repo is pre-configured for Vercel with `vercel.json`:

- Build command: `npm run build`
- Output directory: `build`
- SPA rewrites to `index.html`

### Option 1: Vercel Dashboard (recommended)

1. Push this repo to GitHub.
2. In Vercel, click **Add New Project**.
3. Import this repository.
4. Add environment variables in Project Settings:
	- `REACT_APP_SUPABASE_URL`
	- `REACT_APP_SUPABASE_ANON_KEY`
	- `RESEND_API_KEY`
	- `QUOTE_FROM_EMAIL`
	- `QUOTE_TO_EMAIL`
5. Click **Deploy**.

### Option 2: Vercel CLI

```bash
npm i -g vercel
vercel
```

During setup:

- Link to existing project or create a new one.
- Keep detected framework/build settings.
- Add env vars when prompted, or later in Vercel project settings.

For production deploy:

```bash
vercel --prod
```

## Notes

- This app is a client-side React app. All `REACT_APP_*` values are exposed to the browser by design.
- Keep using the Supabase anon key (not service role key) in Vercel env vars.
- `RESEND_API_KEY`, `QUOTE_FROM_EMAIL`, and `QUOTE_TO_EMAIL` are server-side only and are used by `api/send-quote.js`.
- Quote form anti-spam protections are enabled in `api/send-quote.js`: honeypot trap field, minimum fill time (2.5s), and IP rate limit (5 requests per 10 minutes).
