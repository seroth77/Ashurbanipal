# Ashurbanipal — Project History

A running timestamped log of all significant work. Updated at the end of every session and before context compression.

---

## Session 1 — Project Inception
**~2026-04-20**

- Defined full project requirements: board game collection tracker, public-facing, Google OAuth + magic link auth, BGG data, charts/metrics planned
- Selected tech stack: React + TypeScript (Vite), Supabase (PostgreSQL + Auth), Tailwind CSS v4, Vercel
- Established strict SOLID principles as a non-negotiable architectural constraint
- Agreed on planning-first workflow: no code written without user approval

Architecture decisions made:
- CSS custom properties as semantic color tokens (`var(--color-*)`) with `@theme inline` for Tailwind v4 mapping — allows new themes with zero component changes (Open/Closed Principle)
- Pure service functions (no React) for grouping, filtering, sorting — fully testable
- Supabase Row Level Security: public read, owner-only write
- BGG data cached in DB: `getOrFetch()` checks DB first, enriches from BGG API best-effort
- Two-pass grouping algorithm for base games + expansions

Files scaffolded:
- Full Supabase schema (`supabase-schema.sql`) with RLS policies and auto-profile trigger
- All type definitions (`game.types.ts`, `collection.types.ts`, `theme.types.ts`, `view.types.ts`, `listView.types.ts`)
- Supabase client (`api/supabase.client.ts`)
- All service layer (`auth.service.ts`, `game.service.ts`, `collection.service.ts`, `collection.grouping.ts`, `theme.service.ts`, `viewMode.service.ts`, `listView.service.ts`)
- All custom hooks (`useAuth`, `useCollection`, `useGameSearch`, `useTheme`, `useViewMode`, `useListViewState`)
- Auth: `LoginPage.tsx` (Google OAuth + magic link)
- Layout: `App.tsx`, `NavBar.tsx`, `SideNav.tsx`, `main.tsx`
- Pages: `HomePage.tsx`, `LibraryPage.tsx`
- Collection components: `BggSearchInput`, `GameCard`, `GameCardControls`, `CollectionGrid`, `ExpansionRow`
- Theme system: `ThemeContext.tsx`, `ThemeToggle.tsx`
- BGG proxy: `api/bgg/[endpoint].ts` (Vercel serverless), `vite.config.ts` proxy for dev
- CSV seed script: `scripts/seed-games.ts`

---

## Session 2 — Bug Fixes & BGG Blockers
**~2026-04-21**

Errors encountered and resolved:
- Vite scaffold failed (directory not empty) — scaffolded to temp dir, moved files manually
- `VITE_SUPABASE_URL` had `/rest/v1/` suffix — removed, corrected to base URL
- BGG API CORS errors — added Vite proxy `/api/bgg` and Vercel serverless function
- BGG 401 Unauthorized — BGG locked entire XML API v2 behind OAuth in early 2025; Basic Auth, session cookies, OAuth password grant all blocked
- Solution: CSV fallback (176,195 games) + awaiting BGG OAuth app approval

CSV seeding:
- First seed attempt failed: used `line.split(',')` which broke on titles containing commas — fixed with `csv-parse` library
- `bgg_rating decimal(4,2)` overflow — altered column to `numeric` in Supabase SQL editor
- Successfully seeded 176,195 board games into `games` table

---

## Session 3 — UI Refinements
**~2026-04-21**

- Widened `BggSearchInput` dropdown to `w-80`, added year display next to each result (`r.year ?? '—'`)
- Added Remove button to `GameCard` with inline confirmation (Remove / Cancel)
- Added player count and play time display to game cards

---

## Session 4 — Expansion Tabs
**~2026-04-21**

- Designed expansion grouping approach — chose Option E: tabs on the base game card (only shown when expansions exist)
- Built `ExpansionRow.tsx` — compact row with Owned/Wishlist toggles and Remove
- Updated `GameCard.tsx` with tab system (`game` / `expansions` tabs), tab only visible when `expansions.length > 0`
- Updated `CollectionGrid.tsx` to pass expansions to each card
- Added SQL: `ALTER TABLE public.games ADD COLUMN IF NOT EXISTS parent_bgg_id integer`

---

## Session 5 — Theme System
**~2026-04-22**

- Built three-theme system: Light, Dark, Colorblind (deuteranopia-safe)
- CSS custom property tokens in `index.css` mapped via `@theme inline` — Open/Closed compliant
- Light: cool gray background (`#f9fafb`), indigo accent
- Dark: slate background (`#0f172a`), soft indigo accent
- Colorblind: blue (`#0072b2`) + orange (`#d55e00`) palette (Wong color palette)
- `ThemeContext.tsx` + `ThemeToggle.tsx` (☀️ / 🌙 / ◑ three-button toggle)
- `theme.service.ts`: persists to localStorage, respects OS dark mode preference

---

## Session 6 — List View + Filter/Sort
**~2026-04-22**

- Added second collection view: list/table layout
- `ViewToggle.tsx`: ⊞ Cards / ☰ List toggle, persists to localStorage via `viewModeService`
- `CollectionList.tsx`: sortable table with columns: thumbnail, title, year, BGG rating, players, time, status, rating, plays, remove
- `SortableHeader` sub-component with ↑↓ indicators, active column highlighted in accent color
- `ListViewControls.tsx`: filter toolbar — title search, Owned/Wishlist FilterSegments, expansions checkbox, result count
- `listView.service.ts`: pure functions `flattenGroups`, `filterRows`, `sortRows`
- `useListViewState.ts`: manages FilterState + SortState with `useMemo` processing

---

## Session 7 — Rating Control + Status Badges
**~2026-04-22**

- Extracted `RatingControl.tsx` shared component used in both card and list views
  - Shows all 10 buttons (red→green gradient) when `rating === null`
  - Shows only the selected number in its color when rated
  - Clicking selected number deselects (sets to null)
  - `size` prop: `'sm'` (list) | `'md'` (card)
  - Color map: 1=`#ef4444` red → 10=`#15803d` green
- Status column in list view: StatusBadge pills (Owned / Wishlist)
  - Both shown inactive when neither selected
  - Only active badge shown when one is selected

---

## Session 8 — Edit Panel + Status Filter Refactor
**2026-04-22**

- Added `notes: string | null` field to `UserGame` and `UserGameUpdate`
  - Requires SQL: `ALTER TABLE user_games ADD COLUMN notes text;`
- Built `EditGamePanel.tsx`: slide-in panel from right with dark backdrop
  - Holds all editable state locally until Save is clicked
  - Fields: Owned toggle, Wishlist toggle, Rating, Play Count, Notes textarea
  - Escape key closes panel; backdrop click closes panel
- Added Edit button to `GameCard.tsx` (card view)
- Added Edit button to `CollectionListRow` in `CollectionList.tsx` (list view)
- Replaced two separate Owned/Wishlist FilterSegments with single 3-way Status toggle: `All | Owned | Wishlist`
  - `FilterState` simplified: removed `owned` and `wishlist` fields, replaced with `status: 'all' | 'owned' | 'wishlist'`
  - `filterRows()` in `listView.service.ts` updated accordingly
  - Status column in list rows made read-only (static badge, not clickable)
- Fixed Rules of Hooks violation: moved `useMemo` calls above early returns in `LibraryPage.tsx`

---

## Session 9 — Search & Theme Fixes
**2026-04-23**

- Search results now exclude games already in the user's collection
  - Computed `collectionBggIds` Set in `LibraryPage`, filtered `search.results` before passing to `BggSearchInput`
  - Filtering is memoized, `BggSearchInput` component unchanged
- Colorblind theme made visually distinct from light theme
  - Changed background from cool gray (`#f9fafb`) to warm cream/parchment (`#faf6ee`, `#f0e9da`)
  - Borders and muted text carry warm tan tones (`#cfc0a8`, `#6b5a3e`)
  - Accent blue and orange palette unchanged (still deuteranopia-safe)
- FilterSegment selected button styling improved: `font-semibold` + `shadow-sm`; unselected buttons faded to 50% opacity

---

## Session 10 — Mobile View
**2026-04-23**

- `SideNav.tsx`: `hidden md:flex`; added `inDrawer` prop (hides collapse toggle, fills height) and `onClose` prop (auto-closes drawer on nav link click)
- `MobileDrawer.tsx` (new): fixed overlay `z-40 md:hidden`, dark backdrop, Escape key support, `w-56` left panel
- `useMobileNav.ts` (new): `{ isOpen, open, close, toggle }` with `useCallback`
- `NavBar.tsx`: hamburger button (`md:hidden`), replaced sign-out with `UserMenuDropdown`
- `App.tsx`: wired `useMobileNav`, renders `MobileDrawer` with `SideNav inDrawer`
- `CollectionList.tsx`: table wrapped in `overflow-x-auto` with `min-w-[480px]` on table; edit panel rendered via `createPortal(panel, document.body)` to fix invalid table HTML crash

---

## Session 11 — All Plays Section
**2026-04-23**

- `plays.types.ts` (new): `PlaySession`, `PlaySessionInsert`, `PlaySessionUpdate`
- `playSession.service.ts` (new): `IPlaySessionService` + implementation — `getSessions`, `addSession`, `updateSession`, `removeSession`; SELECT joins `game:games(*)`
- `PlaysPage.tsx` (new): header + Log Play button, `PlaySessionList`, `PlaySessionDetail` overlay, `AddPlaySession` panel
- Added `/plays` route in `App.tsx`
- SQL run: `CREATE TABLE play_sessions (...)` with RLS

---

## Session 12 — User Menu & Settings
**2026-04-23**

- `UserMenuDropdown.tsx` (new): avatar circle with initials, dropdown with user name/email, Settings link, Sign out; click-outside close
- `useProfile.ts` (new): fetches and updates profile via `profileService`
- `ProfileSettings.tsx` (new): display name + avatar URL form, live preview, "Saved ✓" confirmation; exports `SettingCard` shared component
- `PreferencesSettings.tsx` (new): default view toggle (Cards/List), theme note
- `SettingsPage.tsx` (new): assembles Profile, Preferences, Export placeholder, Import placeholder
- Added `/settings` route in `App.tsx`; Settings added to `SideNav` nav items

---

## Session 13 — Import Features (BG Stats + BGG Collection)
**2026-04-23**

- `bgStats.parser.ts` (new): pure parser for BG Stats JSON export
  - Builds playerMap (id→name), gameMap (internal id→{bggId, name})
  - Collection: games with `copies[].statusOwned` or `copies[].statusWishlist`
  - Rating: BG Stats 0-100 → our 1-10 via `Math.round(raw/10)`, 0=null
  - Plays: resolves gameRefId→bggId, playerRefId→name, skips 'Anonymous player'
- `bgStats.importer.ts` (new): batch lookup bggId→UUID, upsert collection (`ignoreDuplicates: true`), insert plays (batch 100)
- `useBgStatsImport.ts` (new): state machine `idle→parsing→preview→importing→done/error`
- `BgStatsImport.tsx` (new): drag-drop + file input, preview counts, progress spinner, result summary
- `bggCollection.parser.ts` (new): pure CSV parser with quoted-field handling; maps `objectid`, `own`, `wishlist`, `rating`, `numplays`
- `bggCollection.importer.ts` (new): same batch pattern; upsert with `ignoreDuplicates: false` (BGG is authoritative — overwrites rating + play_count)
- `useBggCollectionImport.ts` (new): same state machine pattern
- `BggCollectionImport.tsx` (new): same UI pattern, accepts `.csv`
- `SettingsPage.tsx` updated: Import card replaced with source tab toggle (BG Stats / BGG Collection)
- Tab toggle dark mode fix: strip uses `--color-bg` + border; active tab uses `--color-border` for contrast across all themes

---

## Session 14 — Avatar Upload
**2026-04-23**

- `avatar.service.ts` (new): client-side Canvas resize to 256×256 JPEG (0.85 quality, center-crop); uploads to Supabase Storage bucket `avatars/{userId}.jpg` with upsert; cache-busts URL with `?t=Date.now()`; maps common Supabase storage errors to readable messages
- `useProfile.ts`: added `uploadAvatar(file)` — resizes, uploads, then saves `avatar_url` to profile row
- `ProfileSettings.tsx` rewritten: avatar URL text field replaced with clickable avatar circle; hover shows "Edit" overlay, uploading shows spinner; upload is immediate on file select (no extra Save step); error displayed inline under avatar
- Supabase Storage setup: `avatars` bucket (public), three RLS policies (`avatars_insert`, `avatars_update`, `avatars_select`) on `storage.objects`
