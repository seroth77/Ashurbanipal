import { useState } from 'react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: '🏠', end: true },
  { label: 'My Collection', to: '/library', icon: '🎲', end: false },
  { label: 'All Plays', to: '/plays', icon: '🎮', end: false },
  { label: 'Settings', to: '/settings', icon: '⚙️', end: false },
];

interface Props {
  inDrawer?: boolean;
  onClose?: () => void;
}

export function SideNav({ inDrawer = false, onClose }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const isCollapsed = inDrawer ? false : collapsed;

  return (
    <aside
      className={`flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-all duration-200 ${
        inDrawer ? 'flex flex-1' : `hidden md:flex ${collapsed ? 'w-12' : 'w-56'}`
      }`}
    >
      {!inDrawer && (
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center justify-end p-3 text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
          aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
        >
          {collapsed ? '»' : '«'}
        </button>
      )}

      <nav className="flex-1 overflow-hidden">
        {NAV_ITEMS.map(({ label, to, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--color-accent-surface)] text-[var(--color-accent)]'
                  : 'text-[var(--color-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)]'
              }`
            }
          >
            <span className="text-lg shrink-0">{icon}</span>
            {!isCollapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
