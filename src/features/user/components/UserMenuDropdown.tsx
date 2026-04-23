import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { useProfile } from '../../../hooks/useProfile';

interface Props {
  user: User;
  onSignOut: () => Promise<void>;
}

function getInitials(displayName: string | null, email: string | undefined): string {
  const name = displayName || email || '?';
  const parts = name.split(/[\s@]/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

export function UserMenuDropdown({ user, onSignOut }: Props) {
  const { profile } = useProfile(user.id);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSignOut = async () => {
    setOpen(false);
    await onSignOut();
  };

  const displayName = profile?.display_name || user.email?.split('@')[0] || 'User';
  const initials = getInitials(profile?.display_name ?? null, user.email);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="User menu"
        aria-expanded={open}
        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
      >
        {profile?.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={displayName}
            className="w-8 h-8 rounded-full object-cover ring-2 ring-[var(--color-border)]"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-text)] flex items-center justify-center text-xs font-semibold select-none">
            {initials}
          </div>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-border)]">
            <p className="text-sm font-semibold text-[var(--color-text)] truncate">{displayName}</p>
            <p className="text-xs text-[var(--color-muted)] truncate">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              to="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--color-text)] hover:bg-[var(--color-bg-subtle)] transition-colors"
            >
              <span className="text-base">⚙️</span>
              Settings
            </Link>
          </div>

          <div className="border-t border-[var(--color-border)] py-1">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--color-danger)] hover:bg-[var(--color-danger-surface)] transition-colors"
            >
              <span className="text-base">↪</span>
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
