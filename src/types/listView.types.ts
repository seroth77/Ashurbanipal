import type { UserGame } from './collection.types';

export type SortField = 'title' | 'year' | 'bgg_rating' | 'rating' | 'play_count';
export type SortDirection = 'asc' | 'desc';

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

export interface FilterState {
  query: string;
  status: 'all' | 'owned' | 'wishlist';
  showExpansions: boolean;
}

export interface ListRow {
  userGame: UserGame;
  isExpansion: boolean;
}
