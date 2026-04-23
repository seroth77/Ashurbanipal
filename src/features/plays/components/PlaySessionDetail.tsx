import { useState, useEffect } from 'react';
import type { PlaySession, PlaySessionUpdate } from '../../../types/plays.types';

interface Props {
  session: PlaySession;
  onUpdate: (id: string, updates: PlaySessionUpdate) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  onClose: () => void;
}

type Mode = 'view' | 'edit';

const inputCls =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent';

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

export function PlaySessionDetail({ session, onUpdate, onRemove, onClose }: Props) {
  const [mode, setMode] = useState<Mode>('view');
  const [confirming, setConfirming] = useState(false);
  const [datePlayed, setDatePlayed] = useState(session.date_played);
  const [players, setPlayers] = useState<string[]>(session.players);
  const [playerInput, setPlayerInput] = useState('');
  const [duration, setDuration] = useState(session.duration_minutes?.toString() ?? '');
  const [winner, setWinner] = useState(session.winner ?? '');
  const [notes, setNotes] = useState(session.notes ?? '');
  const [saving, setSaving] = useState(false);

  const { game } = session;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate(session.id, {
        date_played: datePlayed,
        players,
        duration_minutes: duration ? parseInt(duration, 10) : null,
        winner: winner.trim() || null,
        notes: notes.trim() || null,
      });
      setMode('view');
    } finally {
      setSaving(false);
    }
  };

  const addPlayer = () => {
    const name = playerInput.trim();
    if (name && !players.includes(name)) setPlayers((prev) => [...prev, name]);
    setPlayerInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full sm:max-w-sm bg-[var(--color-surface)] border-l border-[var(--color-border)] flex flex-col shadow-xl overflow-y-auto">

        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
          <h2 className="font-semibold text-[var(--color-text)]">
            {mode === 'edit' ? 'Edit Session' : 'Session Details'}
          </h2>
          <button onClick={onClose} className="text-[var(--color-muted)] hover:text-[var(--color-text)] text-xl leading-none transition-colors">×</button>
        </div>

        <div className="flex gap-3 px-5 py-4 border-b border-[var(--color-border)]">
          {game?.thumbnail ? (
            <img src={game.thumbnail} alt={game.title} className="w-14 h-14 object-contain rounded shrink-0" />
          ) : (
            <div className="w-14 h-14 bg-[var(--color-bg-subtle)] rounded shrink-0 flex items-center justify-center text-2xl">🎲</div>
          )}
          <div className="min-w-0 self-center">
            <p className="font-semibold text-[var(--color-text)] text-sm leading-snug">{game?.title ?? 'Unknown game'}</p>
            {game?.year && <p className="text-xs text-[var(--color-muted)] mt-0.5">{game.year}</p>}
          </div>
        </div>

        <div className="flex flex-col gap-5 px-5 py-5 flex-1">
          {mode === 'view' ? (
            <>
              <DetailRow label="Date" value={formatDate(session.date_played)} />
              <DetailRow
                label="Players"
                value={session.players.length > 0 ? session.players.join(', ') : '—'}
              />
              {session.duration_minutes != null && (
                <DetailRow label="Duration" value={`${session.duration_minutes} min`} />
              )}
              {session.winner && (
                <DetailRow label="Winner" value={session.winner} highlight />
              )}
              {session.notes && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">Notes</span>
                  <p className="text-sm text-[var(--color-text)] leading-relaxed">{session.notes}</p>
                </div>
              )}
            </>
          ) : (
            <>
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
                  <button onClick={addPlayer} className="px-3 py-2 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium hover:opacity-90 transition-opacity">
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
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How did it go?" rows={3} className={`${inputCls} resize-none`} />
              </Field>
            </>
          )}
        </div>

        <div className="flex gap-2 px-5 py-4 border-t border-[var(--color-border)]">
          {mode === 'view' ? (
            <>
              <button
                onClick={() => setMode('edit')}
                className="flex-1 bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium py-2 rounded-lg hover:opacity-90 transition-opacity"
              >
                Edit
              </button>
              {confirming ? (
                <>
                  <button
                    onClick={async () => { await onRemove(session.id); onClose(); }}
                    className="flex-1 bg-[var(--color-danger)] text-white text-sm font-medium py-2 rounded-lg hover:opacity-90 transition-opacity"
                  >
                    Confirm Delete
                  </button>
                  <button
                    onClick={() => setConfirming(false)}
                    className="px-3 text-xs text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setConfirming(true)}
                  className="flex-1 bg-[var(--color-bg-subtle)] text-[var(--color-muted)] text-sm font-medium py-2 rounded-lg hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-surface)] transition-colors"
                >
                  Delete
                </button>
              )}
            </>
          ) : (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => setMode('view')}
                className="flex-1 bg-[var(--color-bg-subtle)] text-[var(--color-muted)] text-sm font-medium py-2 rounded-lg hover:text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
              >
                Cancel
              </button>
            </>
          )}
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

function DetailRow({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">{label}</span>
      <span className={`text-sm ${highlight ? 'font-semibold text-[var(--color-accent)]' : 'text-[var(--color-text)]'}`}>
        {value}
      </span>
    </div>
  );
}
