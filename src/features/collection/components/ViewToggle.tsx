import type { ViewMode } from '../../../types/view.types';

interface ViewOption {
  value: ViewMode;
  label: string;
  icon: string;
  title: string;
}

const VIEW_OPTIONS: ViewOption[] = [
  { value: 'card', label: 'Cards', icon: '⊞', title: 'Card view' },
  { value: 'list', label: 'List', icon: '☰', title: 'List view' },
];

interface Props {
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
}

export function ViewToggle({ viewMode, onChangeViewMode }: Props) {
  return (
    <div
      className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-0.5 gap-0.5"
      role="group"
      aria-label="Select view"
    >
      {VIEW_OPTIONS.map((option) => (
        <button
          key={option.value}
          onClick={() => onChangeViewMode(option.value)}
          title={option.title}
          aria-pressed={viewMode === option.value}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
            viewMode === option.value
              ? 'bg-[var(--color-surface)] text-[var(--color-accent)] shadow-sm'
              : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
          }`}
        >
          <span>{option.icon}</span>
          <span className="hidden sm:inline">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
