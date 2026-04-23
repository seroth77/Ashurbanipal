import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-6 text-center px-4 min-h-full">
      <h1 className="text-4xl font-bold text-[var(--color-text)]">Track your board game collection</h1>
      <p className="text-lg text-[var(--color-muted)] max-w-md">
        Log games you own, rate them, track plays, and compare with other collectors.
      </p>
      <Link
        to={user ? '/library' : '/login'}
        className="bg-[var(--color-accent)] text-[var(--color-accent-text)] px-6 py-3 rounded-lg text-sm font-medium hover:bg-[var(--color-accent-hover)] transition-colors"
      >
        {user ? 'Go to my collection' : 'Get started'}
      </Link>
    </div>
  );
}
