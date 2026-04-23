import type { FilterState } from '../../../types/listView.types';

interface Props {
  filters: FilterState;
  resultCount: number;
  onFilterChange: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
}

export function ListViewControls({ filters, resultCount, onFilterChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-[var(--color-bg-subtle)] border border-[var(--color-border)]">
      {/* Title search */}
      <input
        type="text"
        value={filters.query}
        onChange={(e) => onFilterChange('query', e.target.value)}
        placeholder="Filter by title..."
        className="border border-[var(--color-border)] rounded-lg px-3 py-1.5 text-sm bg-[var(--color-surface)] text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent w-48"
      />

      {/* Status filter */}
      <FilterSegment
        label="Status"
        value={filters.status}
        options={[
          { value: 'all', label: 'All' },
          { value: 'owned', label: 'Owned' },
          { value: 'wishlist', label: 'Wishlist' },
        ]}
        onChange={(val) => onFilterChange('status', val as FilterState['status'])}
      />

      {/* Expansions toggle */}
      <label className="flex items-center gap-2 text-sm text-[var(--color-text)] cursor-pointer select-none">
        <input
          type="checkbox"
          checked={filters.showExpansions}
          onChange={(e) => onFilterChange('showExpansions', e.target.checked)}
          className="accent-[var(--color-accent)] w-4 h-4 cursor-pointer"
        />
        Show expansions
      </label>

      {/* Result count */}
      <span className="ml-auto text-xs text-[var(--color-muted)]">
        {resultCount} {resultCount === 1 ? 'game' : 'games'}
      </span>
    </div>
  );
}

interface FilterSegmentProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (val: string) => void;
}

function FilterSegment({ label, value, options, onChange }: FilterSegmentProps) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-[var(--color-muted)] font-medium">{label}:</span>
      <div className="flex rounded-md border border-[var(--color-border)] overflow-hidden">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`px-2.5 py-1 text-xs font-medium transition-colors ${
              value === opt.value
                ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-sm font-semibold'
                : 'bg-[var(--color-surface)] text-[var(--color-muted)] opacity-50 hover:opacity-100 hover:text-[var(--color-text)]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
