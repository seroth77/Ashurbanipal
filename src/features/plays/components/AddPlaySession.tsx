import { useState, useEffect } from 'react';
import type { Game } from '../../../types/game.types';
import type { PlaySessionInsert } from '../../../types/plays.types';
import { useGameSearch } from '../../../hooks/useGameSearch';
import { BggSearchInput } from '../../collection/components/BggSearchInput';

interface Props {
  onAdd: (data: PlaySessionInsert) => Promise<void>;
  onClose: () => void;
  onResolveGame: (bggId: number) => Promise<Game>;
}

const todayStr = () => new Date().toISOString().split('T')[0];

const inputCls =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent';

export function AddPlaySession({ onAdd, onClose, onResolveGame }: Props) {
  const search = useGameSearch();
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [resolvingGame, setResolvingGame] = useState(false);
  const [datePlayed, setDatePlayed] = useState(todayStr);
  const [players, setPlayers] = useState<string[]>([]);
  const [playerInput, setPlayerInput] = useState('');
  const [duration, setDuration] = useState('');
  const [winner, setWinner] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSelectGame = async (bggId: number) => {
    setResolvingGame(true);
    try {
      const game = await onResolveGame(bggId);
      setSelectedGame(game);
    } finally {
      setResolvingGame(false);
      search.clear();
    }
  };

  const addPlayer = () => {
    const name = playerInput.trim();
    if (name && !players.includes(name)) setPlayers((prev) => [...prev, name]);
    setPlayerInput('');
  };

  const handleSave = async () => {
    if (!datePlayed) return;
    setSaving(true);
    try {
      await onAdd({
        game_id: selectedGame?.id ?? null,
        date_played: datePlayed,
        players,
        duration_minutes: duration ? parseInt(duration, 10) : null,
        winner: winner.trim() || null,
        notes: notes.trim() || null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full sm:max-w-sm bg-[var(--color-surface)] border-l border-[var(--color-border)] flex flex-col shadow-xl overflow-y-auto">

        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
          <h2 className="font-semibold text-[var(--color-text)]">Log a Play</h2>
          <button onClick={onClose} className="text-[var(--color-muted)] hover:text-[var(--color-text)] text-xl leading-none transition-colors">×</button>
        </div>

        <div className="flex flex-col gap-5 px-5 py-5 flex-1">
          <Field label="Game">
            {selectedGame ? (
              <div className="flex items-center gap-3 p-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
                {selectedGame.thumbnail && (
                  <img src={selectedGame.thumbnail} alt={selectedGame.title} className="w-10 h-10 object-contain rounded shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-text)] truncate">{selectedGame.title}</p>
                  {selectedGame.year && <p className="text-xs text-[var(--color-muted)]">{selectedGame.year}</p>}
                </div>
                <button
                  onClick={() => setSelectedGame(null)}
                  className="text-xs text-[var(--color-muted)] hover:text-[var(--color-danger)] shrink-0 transition-colors"
                >
                  Change
                </button>
              </div>
            ) : (
              <BggSearchInput
                query={search.query}
                results={search.results}
                loading={search.loading || resolvingGame}
                onQueryChange={search.search}
                onSelect={handleSelectGame}
                onClose={search.clear}
              />
            )}
          </Field>

          <Field label="Date Played">
            <input type="date" value={datePlayed} onChange={(e) => setDatePlayed(e.target.value)} className={inputCls} />
          </Field>

          <Field label="Players">
            <div className="flex gap-2">
              <input
                type="text"
                value={playerInput}
                onChange={(e) => setPlayerInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addPlayer(); } }}
                placeholder="Add a player..."
                className={`${inputCls} flex-1`}
              />
              <button
                onClick={addPlayer}
                className="px-3 py-2 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Add
              </button>
            </div>
            {players.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {players.map((p) => (
                  <span key={p} className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--color-bg-subtle)] text-[var(--color-text)] border border-[var(--color-border)]">
                    {p}
                    <button
                      onClick={() => setPlayers((prev) => prev.filter((x) => x !== p))}
                      className="text-[var(--color-muted)] hover:text-[var(--color-danger)] leading-none transition-colors"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Field>

          <Field label="Duration (minutes)">
            <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Optional" min="1" className={inputCls} />
          </Field>

          <Field label="Winner">
            <input type="text" value={winner} onChange={(e) => setWinner(e.target.value)} placeholder="Optional" className={inputCls} />
          </Field>

          <Field label="Notes">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did it go?"
              rows={3}
              className={`${inputCls} resize-none`}
            />
          </Field>
        </div>

        <div className="flex gap-2 px-5 py-4 border-t border-[var(--color-border)]">
          <button
            onClick={handleSave}
            disabled={!datePlayed || saving}
            className="flex-1 bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Log Play'}
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-[var(--color-bg-subtle)] text-[var(--color-muted)] text-sm font-medium py-2 rounded-lg hover:text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">{label}</span>
      {children}
    </div>
  );
}
