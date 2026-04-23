import type { UserGame, UserGameUpdate } from '../../../types/collection.types';
import { RatingControl } from './RatingControl';

interface Props {
  userGame: UserGame;
  onUpdate: (id: string, updates: UserGameUpdate) => void;
}

export function GameCardControls({ userGame, onUpdate }: Props) {
  const { id, owned, wishlist, rating, play_count } = userGame;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <ToggleChip label="Owned" active={owned} onChange={(val) => onUpdate(id, { owned: val })} />
        <ToggleChip label="Wishlist" active={wishlist} onChange={(val) => onUpdate(id, { wishlist: val })} />
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-[var(--color-muted)] w-10">Rating</span>
        <RatingControl
          rating={rating}
          onChange={(val) => onUpdate(id, { rating: val })}
        />
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-[var(--color-muted)] w-10">Plays</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onUpdate(id, { play_count: Math.max(0, play_count - 1) })}
            className="w-6 h-6 rounded bg-[var(--color-bg-subtle)] text-[var(--color-text)] hover:bg-[var(--color-border)] text-sm font-medium transition-colors"
          >
            −
          </button>
          <span className="text-sm font-medium text-[var(--color-text)] w-6 text-center">{play_count}</span>
          <button
            onClick={() => onUpdate(id, { play_count: play_count + 1 })}
            className="w-6 h-6 rounded bg-[var(--color-bg-subtle)] text-[var(--color-text)] hover:bg-[var(--color-border)] text-sm font-medium transition-colors"
          >
            +
          </button>
        </div>
      </div>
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
