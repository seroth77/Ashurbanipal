import { useViewMode } from '../../../hooks/useViewMode';
import { SettingCard } from './ProfileSettings';

export function PreferencesSettings() {
  const { viewMode, setViewMode } = useViewMode();

  return (
    <SettingCard title="Preferences" description="Customize how the app behaves for you.">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">
            Default Collection View
          </label>
          <div className="flex rounded-lg border border-[var(--color-border)] overflow-hidden w-fit">
            {(['card', 'list'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-2 text-sm font-medium transition-colors capitalize ${
                  viewMode === mode
                    ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)]'
                    : 'bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                {mode === 'card' ? '⊞ Cards' : '☰ List'}
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--color-muted)]">Saved automatically. Takes effect next time you open your collection.</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">Theme</label>
          <p className="text-sm text-[var(--color-text)]">
            Use the <span className="font-medium">☀️ / 🌙 / ◑</span> toggle in the navigation bar to switch between Light, Dark, and Colorblind themes.
          </p>
        </div>
      </div>
    </SettingCard>
  );
}
