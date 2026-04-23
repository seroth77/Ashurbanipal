import { useState, useEffect } from 'react';
import type { UserGame, UserGameUpdate } from '../../../types/collection.types';
import { RatingControl } from './RatingControl';

interface Props {
  userGame: UserGame;
  onUpdate: (id: string, updates: UserGameUpdate) => void;
  onClose: () => void;
}

export function EditGamePanel({ userGame, onUpdate, onClose }: Props) {
  const { game } = userGame;
  const [owned, setOwned] = useState(userGame.owned);
  const [wishlist, setWishlist] = useState(userGame.wishlist);
  const [rating, setRating] = useState<number | null>(userGame.rating);
  const [playCount, setPlayCount] = useState(userGame.play_count);
  const [notes, setNotes] = useState(userGame.notes ?? '');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!game) return null;

  const handleSave = () => {
    onUpdate(userGame.id, {
      owned,
      wishlist,
      rating,
      play_count: playCount,
      notes: notes.trim() || null,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="flex-1 bg-black/40"
        onClick={onClose}
        aria-label="Close panel"
      />

      <div className="w-full sm:max-w-sm bg-[var(--color-surface)] border-l border-[var(--color-border)] flex flex-col shadow-xl overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
          <h2 className="font-semibold text-[var(--color-text)]">Edit Game</h2>
          <button
            onClick={onClose}
            className="text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors text-xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="flex gap-3 px-5 py-4 border-b border-[var(--color-border)]">
          {game.thumbnail ? (
            <img src={game.thumbnail} alt={game.title} className="w-14 h-14 object-contain rounded shrink-0" />
          ) : (
            <div className="w-14 h-14 bg-[var(--color-bg-subtle)] rounded shrink-0 flex items-center justify-center text-2xl">
              🎲
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-[var(--color-text)] text-sm leading-snug">{game.title}</p>
            {game.year && <p className="text-xs text-[var(--color-muted)] mt-0.5">{game.year}</p>}
          </div>
        </div>

        <div className="flex flex-col gap-5 px-5 py-5 flex-1">
          <Field label="Status">
            <div className="flex gap-2">
              <ToggleChip label="Owned" active={owned} onChange={setOwned} />
              <ToggleChip label="Wishlist" active={wishlist} onChange={setWishlist} />
            </div>
          </Field>

          <Field label="Rating">
            <RatingControl rating={rating} onChange={setRating} />
          </Field>

          <Field label="Play Count">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPlayCount((n) => Math.max(0, n - 1))}
                className="w-7 h-7 rounded bg-[var(--color-bg-subtle)] text-[var(--color-text)] hover:bg-[var(--color-border)] font-medium transition-colors"
              >
                −
              </button>
              <span className="text-sm font-medium text-[var(--color-text)] w-8 text-center">{playCount}</span>
              <button
                onClick={() => setPlayCount((n) => n + 1)}
                className="w-7 h-7 rounded bg-[var(--color-bg-subtle)] text-[var(--color-text)] hover:bg-[var(--color-border)] font-medium transition-colors"
              >
                +
              </button>
            </div>
          </Field>

          <Field label="Notes">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Personal notes about this game..."
              rows={4}
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent"
            />
          </Field>
        </div>

        <div className="flex gap-2 px-5 py-4 border-t border-[var(--color-border)]">
          <button
            onClick={handleSave}
            className="flex-1 bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium py-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            Save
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

interface FieldProps {
  label: string;
  children: React.ReactNode;
}

function Field({ label, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">{label}</span>
      {children}
    </div>
  );
}

interface ToggleChipProps {
  label: string;
  active: boolean;
  onChange: (val: boolean) => void;
}

function ToggleChip({ label, active, onChange }: ToggleChipProps) {
  return (
    <button
      onClick={() => onChange(!active)}
      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
        active
          ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)]'
          : 'bg-[var(--color-bg-subtle)] text-[var(--color-muted)] hover:bg-[var(--color-border)]'
      }`}
    >
      {label}
    </button>
  );
}
