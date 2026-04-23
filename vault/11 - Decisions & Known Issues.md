# Decisions & Known Issues

**Last updated: 2026-04-23**

A log of non-obvious decisions and known limitations. Helps future sessions avoid re-litigating settled questions.

---

## Architecture Decisions

### Why CSS custom properties instead of Tailwind config for themes
Tailwind config is static (compile-time). Runtime theme switching requires dynamic CSS. Using `var(--color-*)` tokens with `[data-theme]` attribute selectors lets any theme be applied at runtime with zero JavaScript for the color logic. The `@theme inline` mapping bridges tokens to Tailwind utilities. Adding a new theme is a single CSS block — no component changes (Open/Closed).

### Why pure functions for list view logic (not hooks)
`flattenGroups`, `filterRows`, `sortRows` have no side effects and no React dependency. Keeping them pure means they're independently testable and can be reused outside React (e.g., server-side rendering, tests). The hook `useListViewState` is a thin stateful shell around these functions.

### Why two-pass grouping for expansions
A single pass would require either pre-sorting or multiple list scans. Two passes are O(n) with clear intent: first register all base games, then attach expansions. Orphan expansions (parent not in collection) become standalone groups — this is intentional user-visible behavior, not a bug.

### Why `EditGamePanel` holds local state until Save
Immediate DB writes on every toggle/slider change would cause excessive network calls. The panel model batches all edits into one write. It also allows Cancel to discard all changes cleanly.

### Why filter/sort lives in `useListViewState` and not inside `CollectionList`
`CollectionList` is a presentational component — it renders rows, handles local remove/edit state per row. Keeping filter and sort state in the parent hook (`useListViewState`) lets `LibraryPage` pass pre-processed `rows` down, maintaining SRP and allowing the filter controls (`ListViewControls`) to be co-sibling of the list rather than embedded in it.

---

## Known Issues / Limitations

### BGG Rating Gradient in Colorblind Mode
`RatingControl` uses a hardcoded red→green hex color map. In colorblind mode, this gradient still relies on red/green distinction. The colorblind theme cannot override these inline styles. Future fix: provide a colorblind-safe alternative gradient (e.g., white→blue or sequential single-hue).

### No Offline Support
The app requires an active connection to Supabase. No service worker or cache strategy is in place. Collections don't load offline.

### No Optimistic Updates
All mutations (add, update, remove) wait for the Supabase response before refetching. There's no optimistic UI update. On slow connections, the UI may feel laggy.

### BGG Enrichment is Best-Effort
When a game is added that isn't fully in the CSV seed, the BGG API call may fail silently. The game will be added but may have missing thumbnail, description, player counts, or play time until BGG API access is restored.

### `parent_bgg_id` Not Always Populated
The CSV seed may not have `parent_bgg_id` populated for all expansions. Expansion grouping only works when this field is set on the `games` row. If a user adds an expansion and the parent link is missing, the expansion appears as a standalone card.

### No `vercel.json` Yet
SPA routing will break on direct URL access in production until `vercel.json` is added with the rewrite rule. Must be done before deployment.

---

## Rejected Ideas

### Expansion Display Options Considered
Options A–D were considered before choosing Option E (tabs on base card):
- A: Separate "Expansions" section below main grid — too much vertical scroll
- B: Accordion inside each card — visually busy
- C: Indent expansion cards below base — complex layout
- D: Expansion count badge, click to expand — too hidden

Option E (tabs) was chosen: clean, obvious, and the extra tab doesn't appear at all when there are no expansions.

### Owned/Wishlist as Separate Filter Segments
Originally two separate `FilterSegment` controls (Owned: All/Yes/No, Wishlist: All/Yes/No). Replaced with a single 3-way toggle (All/Owned/Wishlist) after deciding that the inline status badges in list rows were no longer needed once the Edit panel existed. The combined toggle is simpler and sufficient.
