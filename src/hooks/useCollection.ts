import { useEffect, useState, useCallback, useMemo } from 'react';
import type { UserGame, UserGameUpdate, CollectionGroup } from '../types/collection.types';
import { collectionService } from '../services/collection.service';
import { groupCollectionByBase } from '../services/collection.grouping';

interface CollectionState {
  groups: CollectionGroup[];
  loading: boolean;
  error: string | null;
  addGame: (gameId: string) => Promise<void>;
  updateGame: (userGameId: string, updates: UserGameUpdate) => Promise<void>;
  removeGame: (userGameId: string) => Promise<void>;
}

export function useCollection(userId: string | null): CollectionState {
  const [items, setItems] = useState<UserGame[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    collectionService
      .getUserCollection(userId)
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [userId]);

  const groups = useMemo(() => groupCollectionByBase(items), [items]);

  const addGame = useCallback(async (gameId: string) => {
    if (!userId) return;
    const entry = await collectionService.addGame(userId, gameId);
    setItems((prev) => [entry, ...prev]);
  }, [userId]);

  const updateGame = useCallback(async (userGameId: string, updates: UserGameUpdate) => {
    await collectionService.updateGame(userGameId, updates);
    setItems((prev) => prev.map((item) => item.id === userGameId ? { ...item, ...updates } : item));
  }, []);

  const removeGame = useCallback(async (userGameId: string) => {
    await collectionService.removeGame(userGameId);
    setItems((prev) => prev.filter((item) => item.id !== userGameId));
  }, []);

  return { groups, loading, error, addGame, updateGame, removeGame };
}
