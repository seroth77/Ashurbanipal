import type { UserGame, UserGameUpdate } from '../../../types/collection.types';

interface Props {
  userGame: UserGame;
  onUpdate: (id: string, updates: UserGameUpdate) => void;
  onRemove: (id: string) => void;
}

export function ExpansionRow({ userGame, onUpdate, onRemove }: Props) {
  const { game } = userGame;
  if (!game) return null;

  return (
    <div className="flex items-center justify-between gap-3 py-2 px-1 border-t border-[var(--color-border)] first:border-t-0">
      <span className="text-sm text-[var(--color-text)] flex-1 min-w-0 truncate">{game.title}</span>
      <div className="flex items-center gap-2 shrink-0">
        <ToggleChip
          label="Owned"
          active={userGame.owned}
          onChange={(val) => onUpdate(userGame.id, { owned: val })}
        />
        <ToggleChip
          label="Wishlist"
          active={userGame.wishlist}
          onChange={(val) => onUpdate(userGame.id, { wishlist: val })}
        />
        <button
          onClick={() => onRemove(userGame.id)}
          className="text-xs text-[var(--color-muted)] hover:text-[var(--color-danger)] transition-colors px-1"
          aria-label="Remove expansion"
        >
          Remove
        </button>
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
      className={`px-2 py-0.5 rounded-full text-xs font-medium transition-colors ${
        active
          ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)]'
          : 'bg-[var(--color-bg-subtle)] text-[var(--color-muted)] hover:bg-[var(--color-border)]'
      }`}
    >
      {label}
    </button>
  );
}
