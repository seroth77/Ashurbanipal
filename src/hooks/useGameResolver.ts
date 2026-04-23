import { useRef, useCallback } from 'react';
import { gameService } from '../services/game.service';
import type { Game } from '../types/game.types';

export function useGameResolver() {
  const cache = useRef(new Map<number, Game>());

  const resolveGame = useCallback(async (bggId: number): Promise<Game> => {
    if (cache.current.has(bggId)) return cache.current.get(bggId)!;
    const game = await gameService.getOrFetch(bggId);
    cache.current.set(bggId, game);
    return game;
  }, []);

  return { resolveGame };
}
