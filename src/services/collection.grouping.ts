import type { UserGame, CollectionGroup } from '../types/collection.types';

export function groupCollectionByBase(items: UserGame[]): CollectionGroup[] {
  const bggIdToGroup = new Map<number, CollectionGroup>();
  const ungrouped: UserGame[] = [];

  // First pass: register all base games and standalone items
  for (const item of items) {
    const parentBggId = item.game?.parent_bgg_id ?? null;
    if (!parentBggId) {
      const group: CollectionGroup = { base: item, expansions: [] };
      if (item.game) bggIdToGroup.set(item.game.bgg_id, group);
      ungrouped.push(item);
    }
  }

  // Second pass: attach expansions to their parent group
  const orphans: UserGame[] = [];
  for (const item of items) {
    const parentBggId = item.game?.parent_bgg_id ?? null;
    if (!parentBggId) continue;

    const parentGroup = bggIdToGroup.get(parentBggId);
    if (parentGroup) {
      parentGroup.expansions.push(item);
    } else {
      // Parent not in collection — treat expansion as standalone
      orphans.push(item);
    }
  }

  // Build final ordered list: base games in original order, orphan expansions at end
  const baseGroups = ungrouped.map((item) =>
    bggIdToGroup.get(item.game!.bgg_id)!
  );
  const orphanGroups: CollectionGroup[] = orphans.map((item) => ({
    base: item,
    expansions: [],
  }));

  return [...baseGroups, ...orphanGroups];
}
