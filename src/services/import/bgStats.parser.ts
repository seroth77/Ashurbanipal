export interface BgStatsCollectionGame {
  bggId: number;
  name: string;
  owned: boolean;
  wishlist: boolean;
  rating: number | null;
}

export interface BgStatsPlay {
  bggId: number;
  gameName: string;
  datePlayed: string;
  durationMinutes: number | null;
  players: string[];
  winner: string | null;
}

export interface BgStatsParseResult {
  isValid: boolean;
  error?: string;
  collectionGames: BgStatsCollectionGame[];
  plays: BgStatsPlay[];
  skippedPlays: number;
}

export function parseBgStatsExport(raw: unknown): BgStatsParseResult {
  const empty: BgStatsParseResult = { isValid: false, collectionGames: [], plays: [], skippedPlays: 0 };

  if (!raw || typeof raw !== 'object') {
    return { ...empty, error: 'Invalid file format.' };
  }

  const data = raw as Record<string, unknown>;

  if (!Array.isArray(data.games) || !Array.isArray(data.plays) || !Array.isArray(data.players)) {
    return { ...empty, error: 'This does not appear to be a valid BG Stats export file.' };
  }

  // player id → name
  const playerMap = new Map<number, string>();
  for (const p of data.players as Array<Record<string, unknown>>) {
    if (typeof p.id === 'number' && typeof p.name === 'string') {
      playerMap.set(p.id, p.name);
    }
  }

  // BG Stats internal game id → { bggId, name }
  const gameMap = new Map<number, { bggId: number; name: string }>();
  for (const g of data.games as Array<Record<string, unknown>>) {
    if (typeof g.id === 'number' && typeof g.bggId === 'number' && g.bggId > 0) {
      gameMap.set(g.id, {
        bggId: g.bggId as number,
        name: ((g.bggName as string) || (g.name as string) || 'Unknown'),
      });
    }
  }

  // Collection: games with owned or wishlist copies
  const collectionGames: BgStatsCollectionGame[] = [];
  for (const g of data.games as Array<Record<string, unknown>>) {
    if (typeof g.bggId !== 'number' || g.bggId === 0) continue;
    const copies = Array.isArray(g.copies) ? (g.copies as Array<Record<string, unknown>>) : [];
    const owned = copies.some((c) => c.statusOwned === true);
    const wishlist = copies.some((c) => c.statusWishlist === true);
    if (!owned && !wishlist) continue;

    const rawRating = typeof g.rating === 'number' ? g.rating : 0;
    const rating = rawRating > 0 ? Math.min(10, Math.max(1, Math.round(rawRating / 10))) : null;

    collectionGames.push({
      bggId: g.bggId as number,
      name: (g.bggName as string) || (g.name as string),
      owned,
      wishlist,
      rating,
    });
  }

  // Plays
  const plays: BgStatsPlay[] = [];
  let skippedPlays = 0;

  for (const play of data.plays as Array<Record<string, unknown>>) {
    if (play.ignored === true) continue;

    const gameInfo = typeof play.gameRefId === 'number' ? gameMap.get(play.gameRefId as number) : null;
    if (!gameInfo) { skippedPlays++; continue; }

    const rawDate = typeof play.playDate === 'string' ? play.playDate : null;
    if (!rawDate) { skippedPlays++; continue; }

    const scores = Array.isArray(play.playerScores)
      ? (play.playerScores as Array<Record<string, unknown>>)
      : [];

    const players = scores
      .map((s) => (typeof s.playerRefId === 'number' ? playerMap.get(s.playerRefId) : undefined))
      .filter((name): name is string => !!name && name !== 'Anonymous player');

    const winnerScore = scores.find((s) => s.winner === true);
    const rawWinner = winnerScore && typeof winnerScore.playerRefId === 'number'
      ? (playerMap.get(winnerScore.playerRefId) ?? null)
      : null;
    const winner = rawWinner === 'Anonymous player' ? null : rawWinner;

    plays.push({
      bggId: gameInfo.bggId,
      gameName: gameInfo.name,
      datePlayed: rawDate.split(' ')[0],
      durationMinutes: typeof play.durationMin === 'number' && (play.durationMin as number) > 0
        ? (play.durationMin as number)
        : null,
      players,
      winner,
    });
  }

  return { isValid: true, collectionGames, plays, skippedPlays };
}
