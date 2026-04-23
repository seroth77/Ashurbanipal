import { useState, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCollection } from '../hooks/useCollection';
import { useGameSearch } from '../hooks/useGameSearch';
import { useViewMode } from '../hooks/useViewMode';
import { useListViewState } from '../hooks/useListViewState';
import { useGameResolver } from '../hooks/useGameResolver';
import { BggSearchInput } from '../features/collection/components/BggSearchInput';
import { CollectionGrid } from '../features/collection/components/CollectionGrid';
import { CollectionList } from '../features/collection/components/CollectionList';
import { ListViewControls } from '../features/collection/components/ListViewControls';
import { ViewToggle } from '../features/collection/components/ViewToggle';
import type { UserGameUpdate } from '../types/collection.types';

export function LibraryPage() {
  const { user, loading: authLoading } = useAuth();
  const { groups, loading, error, addGame, updateGame, removeGame } = useCollection(user?.id ?? null);
  const search = useGameSearch();
  const { viewMode, setViewMode } = useViewMode();
  const { rows, filters, sort, setFilter, toggleSort } = useListViewState(groups);
  const { resolveGame } = useGameResolver();
  const [adding, setAdding] = useState(false);

  const collectionBggIds = useMemo(
    () => new Set(groups.flatMap((g) => [g.base, ...g.expansions].map((ug) => ug.game?.bgg_id).filter((id): id is number => id != null))),
    [groups]
  );

  const searchResults = useMemo(
    () => search.results.filter((r) => !collectionBggIds.has(r.bgg_id)),
    [search.results, collectionBggIds]
  );

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const handleSelectGame = async (bggId: number) => {
    setAdding(true);
    try {
      const game = await resolveGame(bggId);
      const alreadyAdded = groups.some(
        (g) => g.base.game_id === game.id || g.expansions.some((e) => e.game_id === game.id)
      );
      if (!alreadyAdded) await addGame(game.id);
    } finally {
      setAdding(false);
      search.clear();
    }
  };

  const handleUpdate = (id: string, updates: UserGameUpdate) => updateGame(id, updates);
  const handleRemove = (id: string) => removeGame(id);

  return (
    <div className="p-6 space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">My Collection</h1>
        <div className="flex items-center gap-3">
          {adding && <span className="text-sm text-[var(--color-muted)]">Adding...</span>}
          <ViewToggle viewMode={viewMode} onChangeViewMode={setViewMode} />
          <BggSearchInput
            query={search.query}
            results={searchResults}
            loading={search.loading}
            onQueryChange={search.search}
            onSelect={handleSelectGame}
            onClose={search.clear}
          />
        </div>
      </div>

      {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}

      {loading ? (
        <div className="text-sm text-[var(--color-muted)] py-12 text-center">
          Loading your collection...
        </div>
      ) : viewMode === 'card' ? (
        <CollectionGrid groups={groups} onUpdate={handleUpdate} onRemove={handleRemove} />
      ) : (
        <div className="space-y-3">
          <ListViewControls
            filters={filters}
            resultCount={rows.length}
            onFilterChange={setFilter}
          />
          <CollectionList
            rows={rows}
            sort={sort}
            onSort={toggleSort}
            onUpdate={handleUpdate}
            onRemove={handleRemove}
          />
        </div>
      )}
    </div>
  );
}
