import type { PlaySession } from '../../types/plays.types';

export function computePlayFingerprint(
  bggId: number,
  datePlayed: string,
  players: string[],
  durationMinutes: number | null,
  winner: string | null,
): string {
  return `bgstats:${bggId}:${datePlayed}:${[...players].sort().join(',')}:${durationMinutes ?? ''}:${winner ?? ''}`;
}

export function computeFingerprintsFromSessions(sessions: PlaySession[]): Set<string> {
  const set = new Set<string>();
  for (const s of sessions) {
    if (!s.game?.bgg_id) continue;
    set.add(computePlayFingerprint(s.game.bgg_id, s.date_played, s.players, s.duration_minutes, s.winner));
  }
  return set;
}
