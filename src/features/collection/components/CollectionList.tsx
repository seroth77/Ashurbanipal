import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { UserGame, UserGameUpdate } from '../../../types/collection.types';
import type { ListRow, SortField, SortState } from '../../../types/listView.types';
import { RatingControl } from './RatingControl';
import { EditGamePanel } from './EditGamePanel';

interface Props {
  rows: ListRow[];
  sort: SortState;
  onSort: (field: SortField) => void;
  onUpdate: (id: string, updates: UserGameUpdate) => void;
  onRemove: (id: string) => void;
}

export function CollectionList({ rows, sort, onSort, onUpdate, onRemove }: Props) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-[var(--color-muted)] gap-2">
        <span className="text-4xl">🔍</span>
        <p className="text-sm">No games match your filters.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
      <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[480px]">
        <thead>
          <tr className="bg-[var(--color-bg-subtle)] border-b border-[var(--color-border)]">
            <th className="px-4 py-3 w-10" />
            <SortableHeader field="title" label="Title" sort={sort} onSort={onSort} align="left" />
            <SortableHeader field="year" label="Year" sort={sort} onSort={onSort} align="left" className="hidden md:table-cell" />
            <SortableHeader field="bgg_rating" label="BGG" sort={sort} onSort={onSort} align="left" className="hidden lg:table-cell" />
            <th className="text-left px-4 py-3 font-medium text-[var(--color-muted)] hidden lg:table-cell">Players</th>
            <th className="text-left px-4 py-3 font-medium text-[var(--color-muted)] hidden xl:table-cell">Time</th>
            <th className="text-left px-4 py-3 font-medium text-[var(--color-muted)]">Status</th>
            <SortableHeader field="rating" label="Rating" sort={sort} onSort={onSort} align="left" className="hidden md:table-cell" />
            <SortableHeader field="play_count" label="Plays" sort={sort} onSort={onSort} align="center" className="hidden md:table-cell" />
            <th className="px-4 py-3 w-10" />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ userGame, isExpansion }) => (
            <CollectionListRow
              key={userGame.id}
              userGame={userGame}
              isExpansion={isExpansion}
              onUpdate={onUpdate}
              onRemove={onRemove}
            />
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

interface SortableHeaderProps {
  field: SortField;
  label: string;
  sort: SortState;
  onSort: (field: SortField) => void;
  align: 'left' | 'center';
  className?: string;
}

function SortableHeader({ field, label, sort, onSort, align, className = '' }: SortableHeaderProps) {
  const active = sort.field === field;
  const arrow = active ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <th className={`px-4 py-3 font-medium text-${align} ${className}`}>
      <button
        onClick={() => onSort(field)}
        className={`flex items-center gap-1 text-xs font-medium transition-colors ${
          active ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
        }`}
      >
        {label}
        <span className="w-3 text-center">{arrow}</span>
      </button>
    </th>
  );
}

interface RowProps {
  userGame: UserGame;
  isExpansion: boolean;
  onUpdate: (id: string, updates: UserGameUpdate) => void;
  onRemove: (id: string) => void;
}

function CollectionListRow({ userGame, isExpansion, onUpdate, onRemove }: RowProps) {
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const { game } = userGame;
  if (!game) return null;

  const { id, owned, wishlist, rating, play_count } = userGame;

  return (
    <tr className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-bg-subtle)] transition-colors">
      <td className="px-4 py-2">
        {game.thumbnail ? (
          <img src={game.thumbnail} alt={game.title} className="w-8 h-8 object-contain rounded" />
        ) : (
          <div className="w-8 h-8 bg-[var(--color-bg-subtle)] rounded flex items-center justify-center text-sm">🎲</div>
        )}
      </td>

      <td className="px-4 py-2">
        <span className={`font-medium text-[var(--color-text)] ${isExpansion ? 'text-xs text-[var(--color-muted)]' : ''}`}>
          {isExpansion && <span className="mr-1 opacity-50">↳</span>}
          {game.title}
        </span>
      </td>

      <td className="px-4 py-2 text-[var(--color-muted)] hidden md:table-cell">
        {game.year ?? '—'}
      </td>

      <td className="px-4 py-2 hidden lg:table-cell">
        {game.bgg_rating
          ? <span className="font-medium" style={{ color: 'var(--color-star)' }}>★ {Number(game.bgg_rating).toFixed(1)}</span>
          : '—'}
      </td>

      <td className="px-4 py-2 text-[var(--color-muted)] hidden lg:table-cell">
        {game.min_players && game.max_players
          ? game.min_players === game.max_players ? `${game.min_players}` : `${game.min_players}–${game.max_players}`
          : '—'}
      </td>

      <td className="px-4 py-2 text-[var(--color-muted)] hidden xl:table-cell">
        {game.play_time ? `${game.play_time} min` : '—'}
      </td>

      <td className="px-4 py-2">
        {owned && <StatusBadge label="Owned" />}
        {wishlist && <StatusBadge label="Wishlist" />}
        {!owned && !wishlist && <span className="text-xs text-[var(--color-muted)]">—</span>}
      </td>

      <td className="px-4 py-2 hidden md:table-cell">
        <RatingControl
          rating={rating}
          onChange={(val) => onUpdate(id, { rating: val })}
          size="sm"
        />
      </td>

      <td className="px-4 py-2 hidden md:table-cell">
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={() => onUpdate(id, { play_count: Math.max(0, play_count - 1) })}
            className="w-5 h-5 rounded bg-[var(--color-bg-subtle)] text-[var(--color-text)] hover:bg-[var(--color-border)] text-xs font-medium transition-colors"
          >−</button>
          <span className="text-sm font-medium text-[var(--color-text)] w-5 text-center">{play_count}</span>
          <button
            onClick={() => onUpdate(id, { play_count: play_count + 1 })}
            className="w-5 h-5 rounded bg-[var(--color-bg-subtle)] text-[var(--color-text)] hover:bg-[var(--color-border)] text-xs font-medium transition-colors"
          >+</button>
        </div>
      </td>

      <td className="px-4 py-2 text-right">
        <div className="flex items-center gap-2 justify-end">
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-[var(--color-muted)] hover:text-[var(--color-accent)] transition-colors"
          >Edit</button>
          {confirming ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onRemove(id)}
                className="text-xs font-medium text-[var(--color-accent-text)] bg-[var(--color-danger)] hover:bg-[var(--color-danger-hover)] px-2 py-0.5 rounded transition-colors"
              >Remove</button>
              <button
                onClick={() => setConfirming(false)}
                className="text-xs text-[var(--color-muted)] hover:text-[var(--color-text)] px-1 transition-colors"
              >Cancel</button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="text-xs text-[var(--color-muted)] hover:text-[var(--color-danger)] transition-colors"
            >Remove</button>
          )}
        </div>
      </td>

      {editing && createPortal(
        <EditGamePanel
          userGame={userGame}
          onUpdate={onUpdate}
          onClose={() => setEditing(false)}
        />,
        document.body
      )}
    </tr>
  );
}

function StatusBadge({ label }: { label: string }) {
  return (
    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--color-accent)] text-[var(--color-accent-text)]">
      {label}
    </span>
  );
}
