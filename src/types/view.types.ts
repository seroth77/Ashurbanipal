export type ViewMode = 'card' | 'list';

export interface IViewModeService {
  getViewMode(): ViewMode;
  setViewMode(mode: ViewMode): void;
}
