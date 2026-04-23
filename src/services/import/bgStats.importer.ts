import { supabase } from '../../api/supabase.client';
import type { PlaySession } from '../../types/plays.types';
import type { BgStatsParseResult } from './bgStats.parser';
import { computePlayFingerprint } from './playFingerprint';

export interface ImportResult {
  gamesImported: number;
  gamesSkipped: number;
  playsImported: number;
  playsSkipped: number;
  newSessions: PlaySession[];
}

const BATCH = 100;

export async function importBgStats(
  userId: string,
  parsed: BgStatsParseResult,
  onProgress: (message: string) => void,
  existingFingerprints: Set<string>,
): Promise<ImportResult> {
  const result: ImportResult = {
    gamesImported: 0,
    gamesSkipped: 0,
    playsImported: 0,
    playsSkipped: parsed.skippedPlays,
    newSessions: [],
  };

  const allBggIds = [
    ...new Set([
      ...parsed.collectionGames.map((g) => g.bggId),
      ...parsed.plays.map((p) => p.bggId),
    ]),
  ];

  onProgress('Looking up games in database…');
  const { data: gameRows, error: gameError } = await supabase
    .from('games')
    .select('id, bgg_id')
    .in('bgg_id', allBggIds);
  if (gameError) throw gameError;

  const bggIdToUuid = new Map<number, string>();
  for (const row of gameRows ?? []) bggIdToUuid.set(row.bgg_id, row.id);

  // ── Collection ────────────────────────────────────────────────────────────
  if (parsed.collectionGames.length > 0) {
    onProgress(`Importing ${parsed.collectionGames.length} collection games…`);

    const rows: object[] = [];
    for (const game of parsed.collectionGames) {
      const gameId = bggIdToUuid.get(game.bggId);
      if (!gameId) { result.gamesSkipped++; continue; }
      rows.push({
        user_id: userId,
        game_id: gameId,
        owned: game.owned,
        wishlist: game.wishlist,
        rating: game.rating,
      });
    }

    for (let i = 0; i < rows.length; i += BATCH) {
      const batch = rows.slice(i, i + BATCH);
      const { error } = await supabase
        .from('user_games')
        .upsert(batch, { onConflict: 'user_id,game_id', ignoreDuplicates: true });
      if (error) throw error;
      result.gamesImported += batch.length;
    }
  }

  // ── Plays — deduplicated client-side ──────────────────────────────────────
  if (parsed.plays.length > 0) {
    const newPlays = parsed.plays.filter((play) => {
      const fingerprint = computePlayFingerprint(
        play.bggId,
        play.datePlayed,
        play.players,
        play.durationMinutes,
        play.winner,
      );
      return !existingFingerprints.has(fingerprint);
    });

    result.playsSkipped += parsed.plays.length - newPlays.length;

    if (newPlays.length > 0) {
      onProgress(`Importing ${newPlays.length} new play sessions…`);

      const rows: object[] = [];
      for (const play of newPlays) {
        const gameId = bggIdToUuid.get(play.bggId);
        if (!gameId) { result.playsSkipped++; continue; }
        rows.push({
          user_id: userId,
          game_id: gameId,
          date_played: play.datePlayed,
          players: play.players,
          duration_minutes: play.durationMinutes,
          winner: play.winner,
          notes: null,
        });
      }

      for (let i = 0; i < rows.length; i += BATCH) {
        const batch = rows.slice(i, i + BATCH);
        const { data, error } = await supabase
          .from('play_sessions')
          .insert(batch)
          .select('*, game:games(*)');
        if (error) throw error;
        result.playsImported += batch.length;
        result.newSessions.push(...(data as PlaySession[]));
      }
    }
  }

  onProgress('Done!');
  return result;
}
