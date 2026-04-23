import type { Game } from './game.types';

export interface PlaySession {
  id: string;
  user_id: string;
  game_id: string | null;
  date_played: string;
  players: string[];
  duration_minutes: number | null;
  winner: string | null;
  notes: string | null;
  created_at: string;
  game?: Game;
}

export type PlaySessionInsert = {
  game_id: string | null;
  date_played: string;
  players: string[];
  duration_minutes: number | null;
  winner: string | null;
  notes: string | null;
};

export type PlaySessionUpdate = Partial<PlaySessionInsert>;
