import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ThemeToggle } from '../../features/theme/ThemeToggle';
import { UserMenuDropdown } from '../../features/user/components/UserMenuDropdown';

interface Props {
  onMenuToggle?: () => void;
}

export function NavBar({ onMenuToggle }: Props) {
  const { user, signOut } = useAuth();

  return (
    <header className="flex items-center justify-between h-14 px-4 md:px-6 border-b border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
      <div className="flex items-center gap-3">
        {user && onMenuToggle && (
          <button
            onClick={onMenuToggle}
            className="md:hidden p-1.5 rounded text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg-subtle)] transition-colors"
            aria-label="Toggle navigation"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <line x1="2" y1="4.5" x2="16" y2="4.5" />
              <line x1="2" y1="9" x2="16" y2="9" />
              <line x1="2" y1="13.5" x2="16" y2="13.5" />
            </svg>
          </button>
        )}
        <Link to="/" className="text-lg font-semibold text-[var(--color-text)]">
          Ashurbanipal
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        {user ? (
          <UserMenuDropdown user={user} onSignOut={signOut} />
        ) : (
          <Link
            to="/login"
            className="text-sm font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
