import { useRef, useEffect } from 'react';
import type { BggSearchResult } from '../../../types/game.types';

interface Props {
  query: string;
  results: BggSearchResult[];
  loading: boolean;
  onQueryChange: (value: string) => void;
  onSelect: (bggId: number) => void;
  onClose: () => void;
}

export function BggSearchInput({ query, results, loading, onQueryChange, onSelect, onClose }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search board games..."
        className="w-full border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm bg-[var(--color-surface)] text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent"
      />

      {loading && (
        <div className="absolute right-3 top-3 text-[var(--color-muted)] text-xs">Searching...</div>
      )}

      {results.length > 0 && (
        <ul className="absolute z-10 mt-1 right-0 min-w-full w-80 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg shadow-lg max-h-72 overflow-y-auto">
          {results.map((r) => (
            <li key={r.bgg_id}>
              <button
                onClick={() => { onSelect(r.bgg_id); onClose(); }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-bg-subtle)] flex items-center justify-between gap-4 transition-colors"
              >
                <span className="font-medium text-[var(--color-text)]">{r.title}</span>
                <span className="text-[var(--color-muted)] shrink-0">{r.year ?? '—'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
