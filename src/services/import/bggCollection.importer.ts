import { supabase } from '../../api/supabase.client';
import type { BggCollectionParseResult } from './bggCollection.parser';

export interface BggCollectionImportResult {
  gamesImported: number;
  gamesSkipped: number;
}

const BATCH = 100;

export async function importBggCollection(
  userId: string,
  parsed: BggCollectionParseResult,
  onProgress: (message: string) => void,
): Promise<BggCollectionImportResult> {
  const result: BggCollectionImportResult = { gamesImported: 0, gamesSkipped: 0 };

  const allBggIds = parsed.games.map((g) => g.bggId);

  onProgress('Looking up games in database…');
  const { data: gameRows, error: gameError } = await supabase
    .from('games')
    .select('id, bgg_id')
    .in('bgg_id', allBggIds);
  if (gameError) throw gameError;

  const bggIdToUuid = new Map<number, string>();
  for (const row of gameRows ?? []) bggIdToUuid.set(row.bgg_id, row.id);

  onProgress(`Importing ${parsed.games.length} games…`);

  const rows: object[] = [];
  for (const game of parsed.games) {
    const gameId = bggIdToUuid.get(game.bggId);
    if (!gameId) { result.gamesSkipped++; continue; }
    rows.push({
      user_id: userId,
      game_id: gameId,
      owned: game.owned,
      wishlist: game.wishlist,
      rating: game.rating,
      play_count: game.numPlays,
    });
  }

  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH);
    const { error } = await supabase
      .from('user_games')
      .upsert(batch, { onConflict: 'user_id,game_id', ignoreDuplicates: false });
    if (error) throw error;
    result.gamesImported += batch.length;
  }

  onProgress('Done!');
  return result;
}
