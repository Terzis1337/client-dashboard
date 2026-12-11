import { useState } from 'react';

export type Theme = 'light' | 'dark';

/**
 * Reads the theme that index.html applied before React loaded, and toggles it.
 * The choice is saved in localStorage; with nothing saved, the OS setting wins.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  );

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be unavailable (e.g. some private modes); the toggle still works for this visit
    }
    setTheme(next);
  }

  return { theme, toggleTheme };
}
