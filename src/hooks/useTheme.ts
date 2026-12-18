import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'porcelain' | 'obsidian';

const THEME_KEY = 'aurea-theme-v1';

function readInitialTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return raw === 'obsidian' ? 'obsidian' : 'porcelain';
  } catch {
    return 'porcelain';
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'obsidian' ? '#0B0D10' : '#FAF9F6');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'porcelain' ? 'obsidian' : 'porcelain'));
  }, []);

  return { theme, toggleTheme };
}
