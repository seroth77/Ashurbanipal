export interface Game {
  id: string;
  bgg_id: number;
  title: string;
  thumbnail: string | null;
  year: number | null;
  description: string | null;
  min_players: number | null;
  max_players: number | null;
  play_time: number | null;
  bgg_rating: number | null;
  rank: number | null;
  is_expansion: boolean;
  parent_bgg_id: number | null;
  cached_at: string;
}

export interface BggSearchResult {
  bgg_id: number;
  title: string;
  year: number | null;
}
