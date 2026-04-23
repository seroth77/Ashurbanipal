import type { Theme, IThemeService } from '../types/theme.types';

const STORAGE_KEY = 'app-theme';
const DEFAULT_THEME: Theme = 'light';

export const themeService: IThemeService = {
  getTheme(): Theme {
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (stored === 'light' || stored === 'dark' || stored === 'colorblind') return stored;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return DEFAULT_THEME;
  },

  setTheme(theme: Theme): void {
    localStorage.setItem(STORAGE_KEY, theme);
    document.documentElement.setAttribute('data-theme', theme);
  },
};
