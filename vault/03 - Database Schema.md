# Database Schema

**Last updated: 2026-04-23**

---

## Tables

### `games`
Cached board game data from BGG. Publicly readable. Written only by server-side processes (seed script, `getOrFetch`).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | Primary key |
| `bgg_id` | `integer` | BGG's unique game ID — unique constraint |
| `title` | `text` | Game title |
| `thumbnail` | `text` | URL to thumbnail image |
| `year` | `integer` | Year published |
| `description` | `text` | Long-form description |
| `min_players` | `integer` | Minimum player count |
| `max_players` | `integer` | Maximum player count |
| `play_time` | `integer` | Play time in minutes |
| `bgg_rating` | `numeric` | BGG community rating (was `decimal(4,2)` but overflowed — altered to `numeric`) |
| `rank` | `integer` | BGG ranking |
| `is_expansion` | `boolean` | True if this is an expansion |
| `parent_bgg_id` | `integer` | BGG ID of parent game (null for base games) |
| `cached_at` | `timestamptz` | When this row was last fetched from BGG |

**Full-text search index** on `title` — used by `gameService.search()`.

---

### `user_games`
A user's relationship to a game (ownership, wishlist, rating, etc.).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | FK → `auth.users.id` |
| `game_id` | `uuid` | FK → `games.id` |
| `owned` | `boolean` | Default `false` |
| `wishlist` | `boolean` | Default `false` |
| `rating` | `integer` | 1–10, nullable |
| `play_count` | `integer` | Default `0` |
| `notes` | `text` | Personal notes, nullable |
| `created_at` | `timestamptz` | Auto |
| `updated_at` | `timestamptz` | Auto-updated via trigger |

**Unique constraint:** `(user_id, game_id)` — one row per user per game.

---

### `profiles`
Public user profile data. Created automatically when a new user signs up via trigger.

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | PK, FK → `auth.users.id` |
| `display_name` | `text` | Customizable display name |
| `avatar_url` | `text` | Avatar image URL |
| `created_at` | `timestamptz` | Auto |
| `updated_at` | `timestamptz` | Auto |

---

## RLS Policies

### `games`
- `SELECT`: public (anyone can read)
- `INSERT` / `UPDATE`: service role only (seed script, server-side enrichment)

### `user_games`
- `SELECT`: public (anyone can view any user's collection)
- `INSERT`: authenticated users, own rows only (`auth.uid() = user_id`)
- `UPDATE`: authenticated users, own rows only
- `DELETE`: authenticated users, own rows only

### `profiles`
- `SELECT`: public
- `UPDATE`: authenticated users, own profile only

---

## Triggers

### `handle_new_user`
Fires `AFTER INSERT ON auth.users`. Creates a row in `profiles` with `display_name` defaulting to the email prefix.

---

## Pending Migrations

Run these in Supabase SQL Editor if not yet applied:

```sql
-- Expansion support
ALTER TABLE public.games ADD COLUMN IF NOT EXISTS parent_bgg_id integer;

-- Personal notes on games
ALTER TABLE public.user_games ADD COLUMN IF NOT EXISTS notes text;

-- Fix bgg_rating column type if still decimal(4,2)
ALTER TABLE public.games ALTER COLUMN bgg_rating TYPE numeric;
```

---

## Supabase Project

- **URL:** `https://qeubdgepskqirvrhonci.supabase.co`
- **Anon key:** stored in `.env.local` as `VITE_SUPABASE_ANON_KEY`
- **Service role key:** stored in `.env.local` as `SUPABASE_SERVICE_ROLE_KEY` (seed script only, never exposed to browser)
