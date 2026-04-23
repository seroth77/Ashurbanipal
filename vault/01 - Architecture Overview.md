# Architecture Overview

**Last updated: 2026-04-23**

---

## System Diagram

```
Browser (React SPA)
  │
  ├── Supabase Auth          — Google OAuth + magic link
  ├── Supabase PostgreSQL    — games, user_games, profiles
  │     └── RLS              — public read, owner-only write
  │
  ├── /api/bgg/* (Vite proxy in dev, Vercel serverless in prod)
  │     └── BGG XML API v2   — game enrichment (thumbnail, description, etc.)
  │
  └── Vercel                 — static SPA hosting + serverless functions
```

---

## Data Flow

### Adding a Game
1. User types in `BggSearchInput` → debounced query to `gameService.search()`
2. `gameService.search()` queries Supabase `games` table (full-text search on title)
3. Results filtered to exclude games already in collection (`collectionBggIds` Set in `LibraryPage`)
4. User selects a result → `handleSelectGame(bggId)` fires
5. `gameService.getOrFetch(bggId)` — checks DB first; if found returns it; if not, calls BGG API for enrichment (best-effort, silent fail) then upserts
6. `collectionService.addGame(gameId)` — inserts row into `user_games`
7. `useCollection` refetches, `groups` recomputes via `groupCollectionByBase()`

### Editing a Game
1. User clicks Edit on card or list row
2. `EditGamePanel` mounts with local state copied from `userGame`
3. User edits fields → state updates locally (no DB writes yet)
4. Save → `onUpdate(id, updates)` → `collectionService.updateGame()` → Supabase `user_games` update
5. Cancel / Escape / backdrop click → panel closes, local state discarded

### Collection Loading
1. `useCollection(userId)` subscribes on mount
2. Calls `collectionService.getUserCollection(userId)` — SELECT with `game:games(*)` join
3. Returns `UserGame[]` with nested `game` object
4. `useMemo(() => groupCollectionByBase(items))` groups into `CollectionGroup[]`
5. Components receive `groups` — card view renders `CollectionGrid`, list view renders `CollectionList`

---

## SOLID Principles Applied

### Single Responsibility
- Each service has one job: `auth.service` handles auth, `game.service` handles game data, `collection.service` handles user collection
- Each component renders one thing: `RatingControl` renders a rating widget, `EditGamePanel` renders the edit form
- `listView.service.ts` — three pure functions, each doing one transformation: `flattenGroups`, `filterRows`, `sortRows`

### Open/Closed
- Theme system: adding a new theme = new CSS block in `index.css` only. Zero component changes.
- `FilterState` type: new filter fields can be added without changing existing filter logic
- `UserGameUpdate` type: new editable fields added without changing the update pathway

### Liskov Substitution
- `IAuthService`, `IGameService`, `ICollectionService`, `IThemeService`, `IViewModeService` interfaces defined — implementations can be swapped (e.g., for testing)

### Interface Segregation
- Components receive only the props they need — `RatingControl` only needs `rating` + `onChange`, not the full `UserGame`
- `EditGamePanel` receives `userGame`, `onUpdate`, `onClose` — nothing about the list or card context

### Dependency Inversion
- Hooks depend on service interfaces, not concrete Supabase calls
- Components depend on props (abstractions), not services directly
- `LibraryPage` orchestrates everything but its children know nothing about Supabase

---

## File Structure

```
src/
├── api/
│   ├── bgg.api.ts              BGG XML API fetch functions
│   └── supabase.client.ts      Single Supabase client instance
├── components/
│   └── layout/
│       ├── NavBar.tsx
│       └── SideNav.tsx
├── features/
│   ├── auth/
│   │   └── LoginPage.tsx
│   ├── collection/
│   │   └── components/
│   │       ├── BggSearchInput.tsx
│   │       ├── CollectionGrid.tsx
│   │       ├── CollectionList.tsx
│   │       ├── EditGamePanel.tsx
│   │       ├── ExpansionRow.tsx
│   │       ├── GameCard.tsx
│   │       ├── GameCardControls.tsx
│   │       ├── ListViewControls.tsx
│   │       ├── RatingControl.tsx
│   │       └── ViewToggle.tsx
│   └── theme/
│       ├── ThemeContext.tsx
│       └── ThemeToggle.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useCollection.ts
│   ├── useGameSearch.ts
│   ├── useListViewState.ts
│   ├── useTheme.ts
│   └── useViewMode.ts
├── pages/
│   ├── HomePage.tsx
│   └── LibraryPage.tsx
├── services/
│   ├── auth.service.ts
│   ├── collection.grouping.ts
│   ├── collection.service.ts
│   ├── game.service.ts
│   ├── listView.service.ts
│   ├── profile.service.ts
│   ├── theme.service.ts
│   └── viewMode.service.ts
├── types/
│   ├── collection.types.ts
│   ├── game.types.ts
│   ├── listView.types.ts
│   ├── theme.types.ts
│   ├── user.types.ts
│   └── view.types.ts
├── App.tsx
├── index.css
└── main.tsx

api/
└── bgg/
    └── [endpoint].ts           Vercel serverless BGG proxy

scripts/
└── seed-games.ts               CSV seed script (176,195 games)
```
