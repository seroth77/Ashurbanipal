import type { CollectionGroup, UserGameUpdate } from '../../../types/collection.types';
import { GameCard } from './GameCard';

interface Props {
  groups: CollectionGroup[];
  onUpdate: (id: string, updates: UserGameUpdate) => void;
  onRemove: (id: string) => void;
}

export function CollectionGrid({ groups, onUpdate, onRemove }: Props) {
  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-[var(--color-muted)] gap-2">
        <span className="text-5xl">🎲</span>
        <p className="text-sm">Your collection is empty — search for a game above to get started.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {groups.map(({ base, expansions }) => (
        <GameCard
          key={base.id}
          userGame={base}
          expansions={expansions}
          onUpdate={onUpdate}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
