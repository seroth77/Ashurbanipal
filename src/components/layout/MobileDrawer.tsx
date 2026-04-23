import { useEffect } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function MobileDrawer({ isOpen, onClose, children }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 md:hidden flex">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Close navigation" />
      <div className="relative w-56 h-full bg-[var(--color-surface)] border-r border-[var(--color-border)] shadow-xl flex flex-col z-50">
        {children}
      </div>
    </div>
  );
}
