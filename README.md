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
```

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
