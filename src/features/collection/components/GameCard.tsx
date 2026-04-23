import { useState } from 'react';
import type { UserGame, UserGameUpdate } from '../../../types/collection.types';
import { GameCardControls } from './GameCardControls';
import { ExpansionRow } from './ExpansionRow';
import { EditGamePanel } from './EditGamePanel';

type Tab = 'game' | 'expansions';

interface Props {
  userGame: UserGame;
  expansions: UserGame[];
  onUpdate: (id: string, updates: UserGameUpdate) => void;
  onRemove: (id: string) => void;
}

export function GameCard({ userGame, expansions, onUpdate, onRemove }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('game');
  const [editing, setEditing] = useState(false);
  const hasExpansions = expansions.length > 0;
  const { game } = userGame;
  if (!game) return null;

  return (
    <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden flex flex-col">
      <div className="flex gap-3 p-4">
        {game.thumbnail ? (
          <img src={game.thumbnail} alt={game.title} className="w-16 h-16 object-contain rounded shrink-0" />
        ) : (
          <div className="w-16 h-16 bg-[var(--color-bg-subtle)] rounded shrink-0 flex items-center justify-center text-2xl">
            🎲
          </div>
        )}

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-[var(--color-text)] text-sm leading-tight truncate">
            {game.title}
          </h3>
          <div className="flex items-center gap-2 mt-0.5">
            {game.year && <span className="text-xs text-[var(--color-muted)]">{game.year}</span>}
            {game.bgg_rating && (
              <span className="text-xs font-medium" style={{ color: 'var(--color-star)' }}>
                ★ {Number(game.bgg_rating).toFixed(1)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            {game.min_players && game.max_players && (
              <span className="text-xs text-[var(--color-muted)]">
                {game.min_players === game.max_players
                  ? `${game.min_players} players`
                  : `${game.min_players}–${game.max_players} players`}
              </span>
            )}
            {game.play_time && (
              <span className="text-xs text-[var(--color-muted)]">{game.play_time} min</span>
            )}
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-end gap-1">
          <button
            onClick={() => setEditing(true)}
            className="text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-accent)] transition-colors px-1 py-0.5 rounded"
          >
            Edit
          </button>
          {confirming ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onRemove(userGame.id)}
                className="text-xs font-medium text-[var(--color-accent-text)] bg-[var(--color-danger)] hover:bg-[var(--color-danger-hover)] px-2 py-1 rounded transition-colors"
              >
                Remove
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-text)] px-2 py-1 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-danger)] transition-colors px-1 py-0.5 rounded hover:bg-[var(--color-danger-surface)]"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {hasExpansions && (
        <div className="flex border-t border-[var(--color-border)]">
          <TabButton label="Game" active={activeTab === 'game'} onClick={() => setActiveTab('game')} />
          <TabButton
            label={`Expansions (${expansions.length})`}
            active={activeTab === 'expansions'}
            onClick={() => setActiveTab('expansions')}
          />
        </div>
      )}

      <div className="border-t border-[var(--color-border)] px-4 py-3">
        {activeTab === 'game' || !hasExpansions ? (
          <GameCardControls userGame={userGame} onUpdate={onUpdate} />
        ) : (
          <div>
            {expansions.map((expansion) => (
              <ExpansionRow key={expansion.id} userGame={expansion} onUpdate={onUpdate} onRemove={onRemove} />
            ))}
          </div>
        )}
      </div>

      {editing && (
        <EditGamePanel
          userGame={userGame}
          onUpdate={onUpdate}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}

interface TabButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function TabButton({ label, active, onClick }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2 text-xs font-medium transition-colors ${
        active
          ? 'text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]'
          : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
      }`}
    >
      {label}
    </button>
  );
}
