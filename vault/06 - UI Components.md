# UI Components

**Last updated: 2026-04-23**

---

## Layout

### `NavBar.tsx`
Top navigation bar. Contains: app name/logo, `ThemeToggle`, sign-out button (when authenticated).

### `SideNav.tsx`
Left sidebar navigation. Visible only when user is authenticated. Contains navigation links.

### `App.tsx`
Root component. Sets up `BrowserRouter` with routes:
- `/` → `HomePage`
- `/login` → `LoginPage`
- `/library` → `LibraryPage`

Wrapped in `ThemeProvider` in `main.tsx`.

---

## Pages

### `LibraryPage.tsx`
The main collection page. Orchestrates all hooks and passes data down.

**Hooks used:**
- `useAuth()` — gate access
- `useCollection(userId)` — loads groups
- `useGameSearch()` — search state
- `useViewMode()` — card vs. list
- `useListViewState(groups)` — filter/sort state for list view
- `useState(adding)` — adding-in-progress indicator

**Memos:**
- `collectionBggIds` — Set of bgg_ids already in collection (for search exclusion)
- `searchResults` — `search.results` filtered by `collectionBggIds`

**Renders:**
- Header: `ViewToggle` + `BggSearchInput`
- Body: `CollectionGrid` (card mode) or `ListViewControls` + `CollectionList` (list mode)

---

## Collection Components

### `BggSearchInput.tsx`
Search input with results dropdown.
- Props: `query`, `results`, `loading`, `onQueryChange`, `onSelect`, `onClose`
- Results dropdown: `w-80`, anchored `right-0`, max height `72`, scrollable
- Click-outside closes (via `mousedown` listener on `document`)
- Each result shows: title + year (`r.year ?? '—'`)

### `CollectionGrid.tsx`
Responsive card grid.
- Props: `groups`, `onUpdate`, `onRemove`
- Renders `GameCard` for each group

### `GameCard.tsx`
Individual game card.
- Props: `userGame`, `expansions`, `onUpdate`, `onRemove`
- Local state: `confirming` (remove confirmation), `activeTab`, `editing` (edit panel open)
- Tabs only shown when `expansions.length > 0`
- Edit button opens `EditGamePanel`
- Remove button shows inline confirmation

### `GameCardControls.tsx`
Controls section of `GameCard` (game tab).
- Props: `userGame`, `onUpdate`
- Renders: Owned/Wishlist `ToggleChip` buttons, `RatingControl`, play count +/−

### `ExpansionRow.tsx`
Compact row for each expansion shown in the Expansions tab.
- Props: `userGame`, `onUpdate`, `onRemove`
- Renders: thumbnail, title, Owned/Wishlist toggles, Remove button

### `EditGamePanel.tsx`
Slide-in edit panel from the right side of the screen.
- Props: `userGame`, `onUpdate`, `onClose`
- Local state: `owned`, `wishlist`, `rating`, `playCount`, `notes` — all seeded from `userGame` on mount
- Backdrop (left side) click closes; Escape key closes
- Save commits all changes in one `onUpdate` call
- Sections: game header (thumbnail + title), Status, Rating, Play Count, Notes

### `RatingControl.tsx`
Shared rating widget.
- Props: `rating: number | null`, `onChange: (value: number | null) => void`, `size?: 'sm' | 'md'`
- Shows all 10 buttons when `rating === null`
- Shows only selected number when rated
- Clicking active number deselects it

### `CollectionList.tsx`
Table-based list view.
- Props: `rows`, `sort`, `onSort`, `onUpdate`, `onRemove`
- Sub-components: `SortableHeader`, `CollectionListRow`, `StatusBadge`
- Columns: thumbnail | title | year (md+) | BGG (lg+) | players (lg+) | time (xl+) | status | rating (md+) | plays (md+) | actions
- Responsive: columns hidden on smaller viewports via `hidden md:table-cell` etc.

### `CollectionListRow.tsx` (inline in CollectionList)
- Local state: `confirming`, `editing`
- Edit button opens `EditGamePanel`
- Status column: read-only `StatusBadge`

### `ListViewControls.tsx`
Filter toolbar above the list.
- Props: `filters`, `resultCount`, `onFilterChange`
- Controls: title search input, Status `FilterSegment` (All/Owned/Wishlist), expansions checkbox, result count
- `FilterSegment`: selected button has `font-semibold` + `shadow-sm`; unselected faded to 50% opacity

### `ViewToggle.tsx`
Cards / List toggle.
- Props: `viewMode`, `onChangeViewMode`
- Icons: ⊞ Cards / ☰ List
- Persisted to localStorage via `viewModeService`

---

## Theme Components

### `ThemeContext.tsx`
`ThemeProvider` + `useThemeContext`. Applies `data-theme` attribute to `document.documentElement` on change. Reads initial theme from `themeService` (localStorage or OS preference).

### `ThemeToggle.tsx`
Three-button toggle: ☀️ Light / 🌙 Dark / ◑ Colorblind.
- Uses `aria-pressed` for accessibility
- Each button calls `setTheme()`

---

## Auth Components

### `LoginPage.tsx`
- Google OAuth button → `authService.signInWithGoogle()`
- Magic link email form → `authService.signInWithMagicLink(email)`
- Fully themed with CSS custom properties
