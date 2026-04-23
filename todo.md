# Ashurbanipal — TODO

A living checklist. Checked items are done. Updated at the end of every session and before context compression.

---

## Infrastructure & Deployment

- [ ] Configure Vercel deployment (connect GitHub repo, set env vars)
- [ ] Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in Vercel environment
- [ ] Set `BGG_USERNAME`, `BGG_PASSWORD` (or Bearer token once approved) in Vercel environment
- [ ] Run SQL migration in Supabase: `ALTER TABLE user_games ADD COLUMN notes text;`
- [ ] Run SQL migration in Supabase: `ALTER TABLE public.games ADD COLUMN IF NOT EXISTS parent_bgg_id integer;`
- [x] Create Supabase Storage bucket `avatars` (public) with RLS policies

---

## BGG API

- [ ] Await BGG OAuth app approval
- [ ] Once approved: update `api/bgg/[endpoint].ts` to use Bearer token auth
- [ ] Once approved: update `vite.config.ts` proxy to use Bearer token auth
- [ ] Test live BGG enrichment (thumbnail, description, player counts, play time)

### BGG Enrichment Strategy (agreed)
- BGG API is **not** the default call — DB cache is always used first
- Enrichment is triggered **only** when fields are missing (thumbnail, description, player counts, play time) or when admin manually triggers a refresh
- **On add:** if a game is missing fields when the user adds it to their collection, enrich immediately via `gameService.getOrFetch` (already implemented)
- **On import (BG Stats / BGG CSV):** no enrichment at import time — import always succeeds instantly
- **Lazy enrichment:** games missing fields are enriched in the background as the user views them, one at a time with a throttle delay to avoid rate limits
- **Admin refresh:** settings page option to force re-fetch all games in the collection from BGG

### BGG Enrichment — Implementation Tasks
- [ ] `useGameEnricher.ts` hook — watches the visible collection for games missing `thumbnail`; enriches them one at a time in the background (500ms delay between calls) using `gameService.getOrFetch`; updates collection cache when enriched
- [ ] `game.service.ts`: define "incomplete" clearly — missing any of: `thumbnail`, `description`, `min_players`, `max_players`, `play_time`
- [ ] Admin refresh: button in Settings → triggers re-fetch for all user's games where `cached_at` is null or fields are missing
- [ ] Rate limit handling: if BGG returns 429, back off exponentially and surface a non-blocking warning in the UI

### Post-API: Mechanics
- [ ] Fetch mechanics per game from BGG XML API v2 (`/thing?id=&stats=1`)
- [ ] Create `game_mechanics` junction table (`game_id`, `mechanic`) in Supabase
- [ ] Populate mechanics on game enrich/insert, expose on `Game` type
- [ ] Filter collection by mechanic (Dungeon Crawler, Cooperative, Solo, etc.)
- [ ] Display mechanic tags on game cards and detail panels

---

## Collection Features

- [x] Add game to collection via BGG search
- [x] Remove game from collection (with confirmation)
- [x] Owned / Wishlist status toggles
- [x] Rating (1–10, red→green gradient)
- [x] Play count (+/−)
- [x] Expansion grouping (tab on base game card)
- [x] Edit panel (slide-in, all fields + notes)
- [ ] Notes field visible on card/list row (read-only display, not just in edit panel)
- [ ] Loan tracking (track who you've loaned a game to)
- [ ] Custom tags per game

---

## Views

- [x] Card grid view
- [x] List/table view
- [x] View mode persisted to localStorage
- [x] List view: filter by title
- [x] List view: filter by status (All / Owned / Wishlist)
- [x] List view: show/hide expansions toggle
- [x] List view: sort by title, year, BGG rating, rating, plays
- [x] List view: Edit button per row
- [ ] List view: column visibility toggles (show/hide columns)
- [ ] Card view: filter/sort controls (currently only available in list view)

---

## User Profiles

- [ ] Public user library page (`/u/:username`)
- [x] Customizable display name
- [x] Customizable avatar (upload, resized to 256×256 JPEG client-side, stored in Supabase Storage)
- [x] Profile always tied to email address

---

## Charts & Metrics

- [ ] Define metrics schema (still being worked out)
- [ ] Chart: rating distribution for user's collection
- [ ] Chart: play count distribution
- [ ] Chart: owned vs. wishlist breakdown
- [ ] Public metrics visible to anyone browsing a user's library

---

## Community Metrics (Logged-in User Comparisons)

Dedicated section comparing all users' data against each other.

- [ ] Design data model — decide what is public vs. private per user (opt-in visibility setting)
- [ ] Supabase view or RPC that aggregates per-user stats (collection size, total plays, avg rating, top games, most played)
- [ ] Leaderboard: most games owned, most plays logged, highest avg rating
- [ ] Overlap: "X other users also own this game" on game cards/detail
- [ ] Top games across all users (most owned, most played community-wide)
- [ ] Head-to-head comparison between two selected users (shared games, rating differences)
- [ ] Community feed / recent activity (optional, privacy-gated)
- [ ] Privacy controls: per-user toggle for opting out of community stats

---

## Themes

- [x] Light theme
- [x] Dark theme
- [x] Colorblind (deuteranopia-safe) theme
- [x] Theme toggle in navbar (☀️ / 🌙 / ◑)
- [x] Theme persisted to localStorage
- [x] OS dark mode preference respected on first load

---

## Search

- [x] BGG game search (queries Supabase, BGG enrichment best-effort)
- [x] Debounced search (400ms)
- [x] Games already in collection excluded from results
- [ ] Search result shows expansion indicator (is_expansion flag)
- [ ] Recently added games section / empty state improvements

---

## Crowdfunding Carousels (Gamefound & Kickstarter)

Carousels on the home page (and optionally library page) showing active and upcoming board game campaigns.

- [ ] Research Gamefound public API — auth requirements, rate limits, campaign data shape
- [ ] Research Kickstarter API — auth requirements (currently invite-only), alternatives (scraping, unofficial API, third-party aggregators like Boardgamegeek crowdfunding data)
- [ ] Decide on data strategy: live API vs. scheduled Supabase cache (cron job via Vercel)
- [ ] Vercel serverless function: `api/crowdfunding/gamefound.ts` — proxy + cache layer
- [ ] Vercel serverless function: `api/crowdfunding/kickstarter.ts` — proxy + cache layer
- [ ] `crowdfunding.types.ts` — `CampaignCard { id, title, thumbnail, pledged, goal, percentFunded, backers, daysLeft, url, source }`
- [ ] `crowdfunding.service.ts` — `getActiveCampaigns()`, `getUpcomingCampaigns()` with client-side cache (stale-while-revalidate)
- [ ] `useCrowdfundingFeed.ts` hook — fetches once per session, exposes active + upcoming arrays
- [ ] `CampaignCarousel.tsx` — horizontal scroll carousel with campaign cards
- [ ] `CampaignCard.tsx` — thumbnail, title, % funded progress bar, days left, source badge (Gamefound / Kickstarter)
- [ ] Filter carousel by: All / Active / Upcoming, and by source
- [ ] "Notify me" / watchlist feature (save campaigns to user profile)
- [ ] Show "In your wishlist" badge if campaign game matches a wishlist item

---

## Import / Export

- [x] BG Stats JSON import (collection + plays)
- [x] BGG Collection CSV import
- [ ] Export collection as CSV
- [ ] Export play log as CSV
- [ ] BoardGameArena import (future)

---

## Auth

- [x] Google OAuth sign-in
- [x] Magic link email sign-in
- [x] Session persistence (Supabase handles)
- [x] Protected routes (redirect to /login if unauthenticated)
- [ ] Sign-out confirmation

---

## Engineering Housekeeping

- [ ] Write unit tests for pure service functions (`listView.service.ts`, `collection.grouping.ts`)
- [ ] Error boundary component for graceful UI failures
- [ ] Loading skeleton components (currently plain text "Loading...")
- [ ] Accessibility audit (keyboard nav, ARIA labels, focus management)
