import type { CollectionGroup } from '../types/collection.types';
import type { FilterState, ListRow, SortState } from '../types/listView.types';

export function flattenGroups(groups: CollectionGroup[]): ListRow[] {
  return groups.flatMap(({ base, expansions }) => [
    { userGame: base, isExpansion: false },
    ...expansions.map((e) => ({ userGame: e, isExpansion: true })),
  ]);
}

export function filterRows(rows: ListRow[], filters: FilterState): ListRow[] {
  return rows.filter(({ userGame, isExpansion }) => {
    const { game, owned, wishlist } = userGame;
    if (!game) return false;

    if (!filters.showExpansions && isExpansion) return false;

    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      if (!game.title.toLowerCase().includes(q)) return false;
    }

    if (filters.status === 'owned' && !owned) return false;
    if (filters.status === 'wishlist' && !wishlist) return false;

    return true;
  });
}

export function sortRows(rows: ListRow[], sort: SortState): ListRow[] {
  return [...rows].sort((a, b) => {
    const ag = a.userGame;
    const bg = b.userGame;
    let result = 0;

    switch (sort.field) {
      case 'title':
        result = (ag.game?.title ?? '').localeCompare(bg.game?.title ?? '');
        break;
      case 'year':
        result = (ag.game?.year ?? 0) - (bg.game?.year ?? 0);
        break;
      case 'bgg_rating':
        result = (Number(ag.game?.bgg_rating) || 0) - (Number(bg.game?.bgg_rating) || 0);
        break;
      case 'rating':
        result = (ag.rating ?? 0) - (bg.rating ?? 0);
        break;
      case 'play_count':
        result = ag.play_count - bg.play_count;
        break;
    }

    return sort.direction === 'asc' ? result : -result;
  });
}
