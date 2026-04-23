import { useState } from 'react';
import type { ViewMode } from '../types/view.types';
import { viewModeService } from '../services/viewMode.service';

interface UseViewModeResult {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  isCard: boolean;
  isList: boolean;
}

export function useViewMode(): UseViewModeResult {
  const [viewMode, setViewModeState] = useState<ViewMode>(() =>
    viewModeService.getViewMode()
  );

  const setViewMode = (mode: ViewMode) => {
    viewModeService.setViewMode(mode);
    setViewModeState(mode);
  };

  return {
    viewMode,
    setViewMode,
    isCard: viewMode === 'card',
    isList: viewMode === 'list',
  };
}
