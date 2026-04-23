import { createContext, useContext, useState, useEffect, useMemo, useCallback, type ReactNode } from 'react';
import type { PlaySession, PlaySessionInsert, PlaySessionUpdate } from '../types/plays.types';
import { playSessionService } from '../services/playSession.service';
import { computeFingerprintsFromSessions } from '../services/import/playFingerprint';
import { useAuth } from '../hooks/useAuth';

interface PlaySessionsState {
  sessions: PlaySession[];
  fingerprints: Set<string>;
  loading: boolean;
  error: string | null;
  addSession: (data: PlaySessionInsert) => Promise<void>;
  updateSession: (id: string, updates: PlaySessionUpdate) => Promise<void>;
  removeSession: (id: string) => Promise<void>;
  appendImportedSessions: (sessions: PlaySession[]) => void;
}

const PlaySessionsContext = createContext<PlaySessionsState | null>(null);

export function PlaySessionsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<PlaySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { setSessions([]); setLoading(false); return; }
    setLoading(true);
    playSessionService.getSessions(user.id)
      .then(setSessions)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load sessions'))
      .finally(() => setLoading(false));
  }, [user]);

  const fingerprints = useMemo(() => computeFingerprintsFromSessions(sessions), [sessions]);

  const addSession = useCallback(async (data: PlaySessionInsert) => {
    if (!user) return;
    const newSession = await playSessionService.addSession(user.id, data);
    setSessions((prev) => [newSession, ...prev]);
  }, [user]);

  const updateSession = useCallback(async (id: string, updates: PlaySessionUpdate) => {
    await playSessionService.updateSession(id, updates);
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const removeSession = useCallback(async (id: string) => {
    await playSessionService.removeSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const appendImportedSessions = useCallback((newSessions: PlaySession[]) => {
    setSessions((prev) => [...newSessions, ...prev]);
  }, []);

  return (
    <PlaySessionsContext.Provider value={{
      sessions, fingerprints, loading, error,
      addSession, updateSession, removeSession, appendImportedSessions,
    }}>
      {children}
    </PlaySessionsContext.Provider>
  );
}

export function usePlaySessionsContext(): PlaySessionsState {
  const ctx = useContext(PlaySessionsContext);
  if (!ctx) throw new Error('usePlaySessionsContext must be used within PlaySessionsProvider');
  return ctx;
}
