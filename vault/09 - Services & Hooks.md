# Services & Hooks

**Last updated: 2026-04-23**

---

## Design Principles

- **Services are pure TypeScript** — no React, no JSX. Fully testable in isolation.
- **Hooks are thin React wrappers** — they call services and manage state, nothing else.
- **Interfaces defined for every service** — allows mocking for tests and future swapping.

---

## Services

### `auth.service.ts`

Interface: `IAuthService`

| Method | Description |
|--------|-------------|
| `signInWithGoogle()` | Triggers Supabase Google OAuth redirect |
| `signInWithMagicLink(email)` | Sends OTP email via Supabase |
| `signOut()` | Clears Supabase session |
| `getSession()` | Returns current `Session \| null` |
| `getUser()` | Returns current `User \| null` |

---

### `game.service.ts`

Interface: `IGameService`

| Method | Description |
|--------|-------------|
| `search(query)` | Full-text search of `games` table in Supabase. Returns `BggSearchResult[]` |
| `getOrFetch(bggId)` | Gets game from DB or enriches from BGG API (best-effort). Returns `Game` |

`getOrFetch` logic:
1. Query `games` by `bgg_id`
2. If found: return it
3. If not: call BGG API → on success upsert and return; on failure silently return whatever DB has

---

### `collection.service.ts`

Interface: `ICollectionService`

| Method | Description |
|--------|-------------|
| `getUserCollection(userId)` | SELECT from `user_games` with `game:games(*)` join. Returns `UserGame[]` |
| `addGame(gameId, userId)` | INSERT into `user_games` with defaults |
| `updateGame(id, updates)` | UPDATE `user_games` with `UserGameUpdate` fields |
| `removeGame(id)` | DELETE from `user_games` |

---

### `collection.grouping.ts`

Pure function — no class, no interface needed.

```typescript
export function groupCollectionByBase(items: UserGame[]): CollectionGroup[]
```

Two-pass algorithm:
1. Register all base games (`is_expansion === false`) keyed by `game.bgg_id`
2. For each expansion: attach to parent if parent is in collection, otherwise create standalone group
3. Return sorted array of `CollectionGroup[]`

---

### `listView.service.ts`

Three pure functions for the list view data pipeline:

```typescript
export function flattenGroups(groups: CollectionGroup[]): ListRow[]
// Converts CollectionGroup[] → ListRow[] (base + expansions flattened, isExpansion flag set)

export function filterRows(rows: ListRow[], filters: FilterState): ListRow[]
// Filters by: query (title search), status ('all'|'owned'|'wishlist'), showExpansions

export function sortRows(rows: ListRow[], sort: SortState): ListRow[]
// Sorts by: title, year, bgg_rating, rating, play_count (asc or desc)
```

---

### `theme.service.ts`

Interface: `IThemeService`

| Method | Description |
|--------|-------------|
| `getTheme()` | Reads from `localStorage['theme']`, falls back to OS preference |
| `setTheme(theme)` | Saves to localStorage, sets `document.documentElement.dataset.theme` |

---

### `viewMode.service.ts`

Interface: `IViewModeService`

| Method | Description |
|--------|-------------|
| `getViewMode()` | Reads from `localStorage['viewMode']`, defaults to `'card'` |
| `setViewMode(mode)` | Saves to localStorage |

---

### `profile.service.ts`

Interface: `IProfileService`

Handles reading and updating user profile data from the `profiles` table.

---

## Hooks

### `useAuth()`

```typescript
const { user, loading } = useAuth();
```

Subscribes to `supabase.auth.onAuthStateChange`. Updates on every auth event (sign in, sign out, token refresh). `loading` is true only during the initial session check.

---

### `useCollection(userId)`

```typescript
const { groups, loading, error, addGame, updateGame, removeGame } = useCollection(userId);
```

- Fetches `UserGame[]` from `collectionService.getUserCollection(userId)`
- `groups` = `useMemo(() => groupCollectionByBase(items), [items])`
- Exposes `addGame`, `updateGame`, `removeGame` which call the service then refetch

---

### `useGameSearch()`

```typescript
const { query, results, loading, error, search, clear } = useGameSearch();
```

- `search(value)` is debounced 400ms
- Calls `gameService.search(value)` on each debounced trigger
- `clear()` resets query and results

---

### `useListViewState(groups)`

```typescript
const { rows, filters, sort, setFilter, toggleSort } = useListViewState(groups);
```

- Manages `FilterState` and `SortState`
- `rows` = `useMemo(() => sortRows(filterRows(flattenGroups(groups), filters), sort), [groups, filters, sort])`
- `setFilter(key, value)` — typed setter for individual filter fields
- `toggleSort(field)` — toggles direction if same field, resets to `asc` if new field

---

### `useTheme()`

```typescript
const { theme, setTheme } = useTheme();
```

Wraps `useThemeContext()`. Reads current theme, exposes setter.

---

### `useViewMode()`

```typescript
const { viewMode, setViewMode } = useViewMode();
```

Reads from and writes to `viewModeService` (localStorage). Used in `LibraryPage` to toggle between card and list views.

---

## Type Definitions

### `FilterState` (`listView.types.ts`)
```typescript
interface FilterState {
  query: string;
  status: 'all' | 'owned' | 'wishlist';
  showExpansions: boolean;
}
```

### `SortState` (`listView.types.ts`)
```typescript
interface SortState {
  field: 'title' | 'year' | 'bgg_rating' | 'rating' | 'play_count';
  direction: 'asc' | 'desc';
}
```

### `UserGameUpdate` (`collection.types.ts`)
```typescript
type UserGameUpdate = Partial<Pick<UserGame, 'owned' | 'wishlist' | 'rating' | 'play_count' | 'notes'>>;
```
