import { useTheme } from '../../hooks/useTheme';
import type { Theme } from '../../types/theme.types';

interface ThemeOption {
  value: Theme;
  label: string;
  icon: string;
  title: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light', icon: '☀️', title: 'Light mode' },
  { value: 'dark', label: 'Dark', icon: '🌙', title: 'Dark mode' },
  { value: 'colorblind', label: 'CB', icon: '◑', title: 'Color blind mode' },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-0.5 gap-0.5"
      role="group"
      aria-label="Select theme"
    >
      {THEME_OPTIONS.map((option) => (
        <button
          key={option.value}
          onClick={() => setTheme(option.value)}
          title={option.title}
          aria-pressed={theme === option.value}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
            theme === option.value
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
