export type Theme = 'light' | 'dark' | 'colorblind';

export interface IThemeService {
  getTheme(): Theme;
  setTheme(theme: Theme): void;
}
