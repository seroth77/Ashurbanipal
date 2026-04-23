import type { ViewMode, IViewModeService } from '../types/view.types';

const STORAGE_KEY = 'app-view-mode';
const DEFAULT: ViewMode = 'card';

export const viewModeService: IViewModeService = {
  getViewMode(): ViewMode {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'card' || stored === 'list' ? stored : DEFAULT;
  },

  setViewMode(mode: ViewMode): void {
    localStorage.setItem(STORAGE_KEY, mode);
  },
};
