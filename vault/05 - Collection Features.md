# Collection Features

**Last updated: 2026-04-23**

---

## UserGame Fields

Each game in a user's collection is a `UserGame` record:

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | UUID |
| `user_id` | `string` | Owner's auth user ID |
| `game_id` | `string` | FK to `games` table |
| `owned` | `boolean` | User owns this game |
| `wishlist` | `boolean` | User wants this game |
| `rating` | `number \| null` | 1–10, null = unrated |
| `play_count` | `number` | Times played |
| `notes` | `string \| null` | Personal notes |
| `game` | `Game` (optional) | Joined game data |

---

## Adding a Game

1. User searches via `BggSearchInput`
2. Search queries Supabase `games` table (full-text on title)
3. Results exclude games already in user's collection (filtered by `bgg_id` in `LibraryPage`)
4. On select: `gameService.getOrFetch(bggId)` — returns the game (fetching from BGG API if not cached)
5. If not already in collection: `collectionService.addGame(gameId)` inserts a `user_games` row
6. Collection refetches and re-renders

---

## Expansion Grouping

Expansions are associated with their parent game and displayed on the parent's card rather than as standalone entries.

### Algorithm (`collection.grouping.ts`)

Two-pass pure function `groupCollectionByBase(items: UserGame[]): CollectionGroup[]`:

**Pass 1:** Register all games where `game.is_expansion === false` as base games.

**Pass 2:** For each expansion in the collection:
- Check if its `game.parent_bgg_id` matches a base game's `game.bgg_id` in the collection
- If yes → attach as expansion to that base game
- If no → treat as standalone base game (orphan expansion — parent not in collection)

### `CollectionGroup`
```typescript
interface CollectionGroup {
  base: UserGame;       // The base game (or orphan expansion)
  expansions: UserGame[]; // Expansions belonging to this base game
}
```

---

## Editing a Game

Via `EditGamePanel` (slide-in panel from right):
- Opens when Edit button clicked on card or list row
- Holds all edits in local React state until Save is clicked
- On Save: calls `onUpdate(id, updates)` → `collectionService.updateGame()`
- On Cancel / Escape / backdrop click: local state discarded, no DB write

### Editable Fields in Panel
- Owned (toggle)
- Wishlist (toggle)
- Rating (RatingControl)
- Play Count (+/−)
- Notes (textarea)

---

## Rating System

Handled by `RatingControl` component. Shared between card view and list view.

- Range: 1–10
- Color gradient: 1 = `#ef4444` (red) → 10 = `#15803d` (green)
- When `rating === null`: shows all 10 buttons
- When rated: shows only the selected number in its color
- Clicking the active number deselects it (sets to `null`)
- `size` prop: `'sm'` for list view, `'md'` for card view

Color map:
```
1  → #ef4444   2  → #f97316   3  → #fb923c   4  → #fbbf24   5  → #facc15
6  → #a3e635   7  → #84cc16   8  → #22c55e   9  → #16a34a   10 → #15803d
```

---

## Removing a Game

Both card and list views have a Remove button with inline confirmation:
- Click Remove → shows "Remove / Cancel" inline
- Click Remove again → `collectionService.removeGame(id)` → row deleted from `user_games`
- Click Cancel → returns to normal state

---

## Status Badges

A game can be `owned`, on `wishlist`, both, or neither.

### Card View
`GameCardControls` has two `ToggleChip` buttons — always visible, click to toggle.

### List View
- Status column shows a read-only badge (`Owned` or `Wishlist` in accent color)
- If neither: shows `—`
- Status is edited through the Edit panel
- The filter bar has a 3-way **Status** toggle: `All | Owned | Wishlist`
