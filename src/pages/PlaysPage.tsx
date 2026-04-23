import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usePlaySessionsContext } from '../context/PlaySessionsContext';
import { useGameResolver } from '../hooks/useGameResolver';
import { PlaySessionList } from '../features/plays/components/PlaySessionList';
import { PlaySessionDetail } from '../features/plays/components/PlaySessionDetail';
import { AddPlaySession } from '../features/plays/components/AddPlaySession';
import type { PlaySession } from '../types/plays.types';

export function PlaysPage() {
  const { user, loading: authLoading } = useAuth();
  const { sessions, loading, error, addSession, updateSession, removeSession } = usePlaySessionsContext();
  const { resolveGame } = useGameResolver();
  const [selectedSession, setSelectedSession] = useState<PlaySession | null>(null);
  const [showAddPanel, setShowAddPanel] = useState(false);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const handleUpdate = async (id: string, updates: Parameters<typeof updateSession>[1]) => {
    await updateSession(id, updates);
    setSelectedSession((prev) => (prev ? { ...prev, ...updates } : null));
  };

  const handleRemove = async (id: string) => {
    await removeSession(id);
    setSelectedSession(null);
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">All Plays</h1>
        <button
          onClick={() => setShowAddPanel(true)}
          className="px-4 py-2 bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
        >
          + Log Play
        </button>
      </div>

      {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}

      {loading ? (
        <div className="text-sm text-[var(--color-muted)] py-12 text-center">Loading plays...</div>
      ) : (
        <PlaySessionList sessions={sessions} onSelect={setSelectedSession} />
      )}

      {selectedSession && (
        <PlaySessionDetail
          session={selectedSession}
          onUpdate={handleUpdate}
          onRemove={handleRemove}
          onClose={() => setSelectedSession(null)}
        />
      )}

      {showAddPanel && (
        <AddPlaySession
          onAdd={addSession}
          onClose={() => setShowAddPanel(false)}
          onResolveGame={resolveGame}
        />
      )}
    </div>
  );
}
