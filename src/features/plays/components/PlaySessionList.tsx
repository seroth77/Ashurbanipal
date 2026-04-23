import type { PlaySession } from '../../../types/plays.types';

interface Props {
  sessions: PlaySession[];
  onSelect: (session: PlaySession) => void;
}

export function PlaySessionList({ sessions, onSelect }: Props) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-[var(--color-muted)] gap-2">
        <span className="text-4xl">🎮</span>
        <p className="text-sm">No plays logged yet. Hit "Log Play" to get started.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[400px]">
          <thead>
            <tr className="bg-[var(--color-bg-subtle)] border-b border-[var(--color-border)]">
              <th className="text-left px-4 py-3 text-xs font-medium text-[var(--color-muted)]">Date</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[var(--color-muted)]">Game</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[var(--color-muted)] hidden sm:table-cell">Players</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[var(--color-muted)] hidden md:table-cell">Duration</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[var(--color-muted)] hidden md:table-cell">Winner</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr
                key={session.id}
                onClick={() => onSelect(session)}
                className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-bg-subtle)] transition-colors cursor-pointer"
              >
                <td className="px-4 py-3 text-xs text-[var(--color-muted)] whitespace-nowrap">
                  {formatDate(session.date_played)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {session.game?.thumbnail ? (
                      <img src={session.game.thumbnail} alt={session.game.title} className="w-8 h-8 object-contain rounded shrink-0" />
                    ) : (
                      <div className="w-8 h-8 bg-[var(--color-bg-subtle)] rounded shrink-0 flex items-center justify-center text-sm border border-[var(--color-border)]">🎲</div>
                    )}
                    <span className="font-medium text-[var(--color-text)] truncate">
                      {session.game?.title ?? <span className="text-[var(--color-muted)] italic">Unknown game</span>}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-[var(--color-muted)] hidden sm:table-cell">
                  {session.players.length > 0
                    ? <span className="truncate max-w-[180px] block">{session.players.join(', ')}</span>
                    : '—'}
                </td>
                <td className="px-4 py-3 text-[var(--color-muted)] hidden md:table-cell">
                  {session.duration_minutes ? `${session.duration_minutes} min` : '—'}
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  {session.winner
                    ? <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--color-accent-surface)] text-[var(--color-accent)]">{session.winner}</span>
                    : <span className="text-[var(--color-muted)]">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}
