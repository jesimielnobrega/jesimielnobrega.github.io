import { useCallback, useEffect, useState } from 'react';

const initial = () => { try { return localStorage.getItem('theme') !== 'light'; } catch { return true; } };

export function useTheme() {
  const [isDark, setDark] = useState(initial);
  useEffect(() => {
    const c = document.documentElement.classList;
    c.toggle('dark', isDark);
    c.toggle('light', !isDark);
    try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch { /* fica só nesta visita */ }
  }, [isDark]);
  const toggleTheme = useCallback(() => setDark((d) => !d), []);
  return { isDark, toggleTheme };
}
