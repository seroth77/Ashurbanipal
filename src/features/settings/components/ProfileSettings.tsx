import { useState, useEffect, useRef } from 'react';
import type { Profile } from '../../../types/user.types';

interface Props {
  profile: Profile | null;
  loading: boolean;
  onSave: (updates: Partial<Pick<Profile, 'display_name' | 'avatar_url'>>) => Promise<void>;
  onAvatarUpload: (file: File) => Promise<void>;
}

export function ProfileSettings({ profile, loading, onSave, onAvatarUpload }: Props) {
  const [displayName, setDisplayName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) setDisplayName(profile.display_name ?? '');
  }, [profile]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await onSave({ display_name: displayName.trim() || null });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError(null);
    setAvatarUploading(true);
    try {
      await onAvatarUpload(file);
    } catch (e) {
      setAvatarError(e instanceof Error ? e.message : 'Upload failed. Please try again.');
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (loading) {
    return <SettingCard title="Profile"><p className="text-sm text-[var(--color-muted)]">Loading...</p></SettingCard>;
  }

  const initials = (displayName || profile?.email || '?').slice(0, 2).toUpperCase();
  const avatarUrl = profile?.avatar_url ?? null;

  return (
    <SettingCard title="Profile" description="Your public display name and avatar.">
      <div className="flex items-center gap-5 mb-5">
        <div className="relative group shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={avatarUploading}
            className="relative w-16 h-16 rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2"
            aria-label="Upload avatar"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[var(--color-accent)] text-[var(--color-accent-text)] flex items-center justify-center text-lg font-semibold select-none">
                {initials}
              </div>
            )}

            <div className={`absolute inset-0 flex items-center justify-center rounded-full transition-opacity ${
              avatarUploading ? 'opacity-100 bg-black/50' : 'opacity-0 group-hover:opacity-100 bg-black/40'
            }`}>
              {avatarUploading ? (
                <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <span className="text-white text-xs font-medium">Edit</span>
              )}
            </div>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-medium text-[var(--color-text)]">{displayName || 'No display name set'}</p>
          <p className="text-sm text-[var(--color-muted)]">{profile?.email}</p>
          <p className="text-xs text-[var(--color-muted)] mt-1">Click avatar to upload — max 5 MB, any image format</p>
          {avatarError && <p className="text-xs text-[var(--color-danger)] mt-1">{avatarError}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Field label="Display Name">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            className={inputCls}
          />
        </Field>
      </div>

      <div className="flex items-center gap-3 mt-5">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        {saved && <span className="text-sm text-[var(--color-muted)]">Saved ✓</span>}
      </div>
    </SettingCard>
  );
}

const inputCls =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

export function SettingCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[var(--color-text)]">{title}</h2>
        {description && <p className="text-sm text-[var(--color-muted)] mt-0.5">{description}</p>}
      </div>
      {children}
    </div>
  );
}
