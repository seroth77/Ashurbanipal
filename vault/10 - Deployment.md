# Deployment

**Last updated: 2026-04-23**

---

## Current Status

**Not yet deployed.** All development is local.  
Target platform: **Vercel** (free tier).

---

## Vercel Setup (When Ready)

### 1. Connect Repository
- Push repo to GitHub
- Connect GitHub repo to Vercel project in the Vercel dashboard
- Framework preset: **Vite**

### 2. Build Settings
Vercel auto-detects Vite. Defaults:
- Build command: `vite build`
- Output directory: `dist`
- Install command: `npm install`

### 3. Environment Variables
Set these in Vercel project settings → Environment Variables:

| Variable | Value |
|----------|-------|
| `VITE_SUPABASE_URL` | `https://qeubdgepskqirvrhonci.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | (from Supabase dashboard) |
| `BGG_USERNAME` | `Ashurbanipal123` |
| `BGG_PASSWORD` | (from `.env.local`) |

> Once BGG OAuth is approved: add `BGG_TOKEN` instead of username/password.

### 4. Serverless Function
`api/bgg/[endpoint].ts` is automatically deployed as a Vercel serverless function.
- Vercel detects the `api/` directory and deploys each file as a function
- The `[endpoint]` dynamic segment catches all BGG endpoint names
- In production, calls to `/api/bgg/*` route to this function

### 5. Supabase Auth Redirect URLs
In Supabase dashboard → Auth → URL Configuration:
- Add the Vercel deployment URL to the allowed redirect URLs
- Format: `https://your-app.vercel.app/**`

---

## Local Development

```bash
npm run dev
```

- Runs Vite dev server on `http://localhost:5173`
- Vite proxy handles `/api/bgg/*` → BGG XML API
- Auth redirects to `http://localhost:5173` (must be in Supabase allowed URLs)

---

## Build

```bash
npm run build
```

- TypeScript compiled + Vite bundles to `dist/`
- Run `npx tsc --noEmit` first to catch type errors before bundling

---

## SPA Routing

React Router handles client-side routing. For Vercel, add a `vercel.json` to ensure all routes serve `index.html`:

```json
{
  "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }]
}
```

> This file has not been created yet — add it before first deployment.

---

## Supabase

- **Platform:** Supabase cloud (free tier)
- **Project:** `qeubdgepskqirvrhonci`
- **Region:** (default — check dashboard)
- Free tier limits: 500MB database, 2GB bandwidth, 50,000 monthly active users
- Schema managed via `supabase-schema.sql` in repo root (run manually in SQL editor)
