import { useThemeContext } from '../features/theme/ThemeContext';
import type { Theme } from '../types/theme.types';

interface UseThemeResult {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isLight: boolean;
  isDark: boolean;
  isColorBlind: boolean;
}

export function useTheme(): UseThemeResult {
  const { theme, setTheme } = useThemeContext();
  return {
    theme,
    setTheme,
    isLight: theme === 'light',
    isDark: theme === 'dark',
    isColorBlind: theme === 'colorblind',
  };
}
