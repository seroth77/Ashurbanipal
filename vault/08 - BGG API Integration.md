# BGG API Integration

**Last updated: 2026-04-23**

---

## Current Status

**BGG XML API v2 is blocked.** In early 2025, BGG locked their entire XML API v2 behind Cloudflare protection and an OAuth approval process. Direct calls fail with 401 or Cloudflare challenges.

**Current workaround:** 176,195 games seeded from CSV export into Supabase. BGG API called only for enrichment on `getOrFetch()` — silently ignored if it fails.

**Pending:** BGG OAuth app approval for `Ashurbanipal123` account.

---

## BGG XML API v2

Base URL: `https://boardgamegeek.com/xmlapi2/`

Endpoints used:
- `/search?query=<title>&type=boardgame` — search by title
- `/thing?id=<bgg_id>&stats=1` — detailed game data

Response format: XML. Parsed in `bgg.api.ts` using browser `DOMParser`.

---

## Proxy Architecture

BGG blocks direct browser requests (CORS). Requests are proxied:

### Dev (Vite proxy)
`vite.config.ts`:
```javascript
server: {
  proxy: {
    '/api/bgg': {
      target: 'https://boardgamegeek.com/xmlapi2',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/bgg/, ''),
      headers: {
        'User-Agent': 'Ashurbanipal/1.0',
        'Authorization': `Basic ${btoa(`${BGG_USERNAME}:${BGG_PASSWORD}`)}`
      }
    }
  }
}
```

### Production (Vercel serverless)
`api/bgg/[endpoint].ts` — proxies requests with the same headers. Deployed as a Vercel Edge/Serverless function.

### Frontend call
`bgg.api.ts` always uses `/api/bgg/` as the base — same URL works in dev (hits Vite proxy) and production (hits Vercel function).

---

## `bgg.api.ts`

Return type: `Omit<Game, 'id' | 'cached_at' | 'rank' | 'is_expansion' | 'parent_bgg_id'>`

Functions:
- `searchBgg(query: string): Promise<BggSearchResult[]>` — returns `{ bgg_id, title, year }[]`
- `fetchBggGame(bggId: number): Promise<...>` — returns full game data for enrichment

---

## `game.service.ts` — `getOrFetch()`

```
getOrFetch(bggId):
  1. Query Supabase games table for matching bgg_id
  2. If found AND recently cached → return it
  3. If not found OR stale → try BGG API enrichment
     - Success: upsert enriched data, return game
     - Fail (401, network, etc.): silently ignore, return what DB has
```

This ensures the app always works even when BGG API is unavailable.

---

## CSV Fallback

### Source
BGG provides a CSV export of all games. The seeded file contained 176,195 rows.

### Seed Script
`scripts/seed-games.ts`:
- Reads CSV from `data/` folder
- Uses `csv-parse` library (important: raw `split(',')` breaks on titles containing commas)
- Upserts in batches of 500 rows to avoid Supabase request limits
- Uses `SUPABASE_SERVICE_ROLE_KEY` to bypass RLS

### Why csv-parse Was Needed
First attempt used `line.split(',')` — failed on titles like "Dungeons & Dragons, 5th Edition" where the comma inside the quoted title shifted all subsequent column values. `csv-parse` handles RFC 4180 quoted fields correctly.

### Column Type Fix
`bgg_rating` was originally `decimal(4,2)` — overflowed on some CSV values. Fixed by running:
```sql
ALTER TABLE public.games ALTER COLUMN bgg_rating TYPE numeric;
```

---

## Once BGG OAuth Is Approved

1. Obtain Bearer token from BGG OAuth flow
2. Update `api/bgg/[endpoint].ts`:
   - Replace Basic Auth header with `Authorization: Bearer <token>`
3. Update `vite.config.ts` proxy:
   - Replace Basic Auth header with Bearer token
4. Add `BGG_TOKEN` to `.env.local` and Vercel environment variables
5. Test live enrichment: thumbnail, description, player counts, play time should populate for new games
