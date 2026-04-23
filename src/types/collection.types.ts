import type { Game } from './game.types';

export interface UserGame {
  id: string;
  user_id: string;
  game_id: string;
  owned: boolean;
  wishlist: boolean;
  rating: number | null;
  play_count: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  game?: Game;
}

export type UserGameUpdate = Partial<
  Pick<UserGame, 'owned' | 'wishlist' | 'rating' | 'play_count' | 'notes'>
>;

export interface CollectionGroup {
  base: UserGame;
  expansions: UserGame[];
}
