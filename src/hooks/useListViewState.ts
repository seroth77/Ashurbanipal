import { useState, useMemo } from 'react';
import type { CollectionGroup } from '../types/collection.types';
import type { FilterState, ListRow, SortField, SortState } from '../types/listView.types';
import { flattenGroups, filterRows, sortRows } from '../services/listView.service';

const DEFAULT_FILTERS: FilterState = {
  query: '',
  status: 'all',
  showExpansions: true,
};

const DEFAULT_SORT: SortState = {
  field: 'title',
  direction: 'asc',
};

interface ListViewState {
  rows: ListRow[];
  filters: FilterState;
  sort: SortState;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  toggleSort: (field: SortField) => void;
}

export function useListViewState(groups: CollectionGroup[]): ListViewState {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);

  const rows = useMemo(() => {
    const flat = flattenGroups(groups);
    const filtered = filterRows(flat, filters);
    return sortRows(filtered, sort);
  }, [groups, filters, sort]);

  const setFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSort = (field: SortField) => {
    setSort((prev) =>
      prev.field === field
        ? { field, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { field, direction: 'asc' }
    );
  };

  return { rows, filters, sort, setFilter, toggleSort };
}
