# Tech Stack

**Last updated: 2026-04-23**

---

## Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18 | UI framework |
| TypeScript | 5 | Type safety |
| Vite | 5 | Build tool and dev server |
| Tailwind CSS | v4 | Utility-first styling |
| @tailwindcss/vite | v4 | Tailwind v4 Vite plugin |
| React Router | v6 | Client-side routing |

### Tailwind v4 Notes
- Uses `@import "tailwindcss"` (not `@tailwind base/components/utilities`)
- Theme tokens mapped via `@theme inline { --color-*: var(--color-*); }` — bridges CSS custom properties to Tailwind utility classes
- No `tailwind.config.js` needed for basic usage
- CSS custom properties defined per theme block in `index.css`

---

## Backend / Infrastructure

| Technology | Purpose |
|------------|---------|
| Supabase | PostgreSQL database + Auth (Google OAuth + magic link) |
| Supabase Auth | Authentication — no passwords stored |
| Supabase RLS | Row Level Security — public read, owner-only write |
| Vercel | Hosting (static SPA) + serverless functions (BGG proxy) |

---

## External APIs

| API | Status | Notes |
|-----|--------|-------|
| BGG XML API v2 | Blocked — OAuth approval pending | Was blocked by Cloudflare + OAuth requirement in early 2025 |
| BGG CSV export | Active — seeded to DB | 176,195 games imported |

### BGG API History
- Original plan: fetch game data directly from `https://boardgamegeek.com/xmlapi2/`
- CORS blocked browser requests → added Vite proxy + Vercel serverless function
- BGG locked entire XML API v2 behind OAuth in early 2025
- Tried: Basic Auth, session cookies, OAuth password grant — all blocked by Cloudflare
- Current solution: CSV fallback (seeded to Supabase) + BGG OAuth approval pending
- BGG credentials: `BGG_USERNAME=Ashurbanipal123`, stored in `.env.local` and will be in Vercel env vars

---

## Dev Dependencies

| Tool | Purpose |
|------|---------|
| csv-parse | CSV parsing for seed script (handles quoted fields with commas in titles) |
| ESLint | Linting |

---

## Environment Variables

| Variable | Used In | Notes |
|----------|---------|-------|
| `VITE_SUPABASE_URL` | Frontend | Base URL, e.g. `https://qeubdgepskqirvrhonci.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Supabase anon/public key |
| `BGG_USERNAME` | Vite proxy + Vercel fn | BGG account username |
| `BGG_PASSWORD` | Vite proxy + Vercel fn | BGG account password |
| `SUPABASE_SERVICE_ROLE_KEY` | Seed script only | Bypasses RLS for bulk insert |

> **Security note:** `VITE_*` vars are exposed to the browser bundle. Never put secret keys in `VITE_*` vars.
