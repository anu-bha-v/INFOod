import React, { createContext, useContext, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { HEALTH_THEME, NORMAL_THEME, ThemePalette } from './tokens';

interface ThemeContextValue {
  theme: ThemePalette;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: NORMAL_THEME,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useAppStore((s) => s.mode);
  const value = useMemo(
    () => ({ theme: mode === 'health' ? HEALTH_THEME : NORMAL_THEME }),
    [mode]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
