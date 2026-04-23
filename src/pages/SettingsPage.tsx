import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import { ProfileSettings } from '../features/settings/components/ProfileSettings';
import { PreferencesSettings } from '../features/settings/components/PreferencesSettings';
import { SettingCard } from '../features/settings/components/ProfileSettings';
import { BgStatsImport } from '../features/settings/components/BgStatsImport';
import { BggCollectionImport } from '../features/settings/components/BggCollectionImport';

type ImportSource = 'bgstats' | 'bgg';

export function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading, updateProfile, uploadAvatar } = useProfile(user?.id ?? null);
  const [importSource, setImportSource] = useState<ImportSource>('bgstats');

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Settings</h1>

      <ProfileSettings
        profile={profile}
        loading={profileLoading}
        onSave={updateProfile}
        onAvatarUpload={uploadAvatar}
      />

      <PreferencesSettings />

      <SettingCard title="Export" description="Download your collection or play log in various formats.">
        <div className="flex items-center gap-3 py-2">
          <span className="text-2xl">📤</span>
          <p className="text-sm text-[var(--color-muted)]">Export options coming soon.</p>
        </div>
      </SettingCard>

      <SettingCard title="Import" description="Import your games from other platforms.">
        <div className="flex flex-col gap-4">
          <div className="flex gap-1 p-1 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] self-start">
            {(['bgstats', 'bgg'] as ImportSource[]).map((src) => (
              <button
                key={src}
                onClick={() => setImportSource(src)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  importSource === src
                    ? 'bg-[var(--color-border)] text-[var(--color-text)] shadow-sm'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                {src === 'bgstats' ? 'BG Stats' : 'BGG Collection'}
              </button>
            ))}
          </div>

          {importSource === 'bgstats' && <BgStatsImport userId={user.id} />}
          {importSource === 'bgg' && <BggCollectionImport userId={user.id} />}
        </div>
      </SettingCard>
    </div>
  );
}
