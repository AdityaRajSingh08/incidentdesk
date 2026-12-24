import { useState } from 'react';
import { flushSync } from 'react-dom';

// index.html sets the first theme before the page appears, so it never flashes.
const currentTheme = () => document.documentElement.dataset.theme;

export function useTheme() {
  const [theme, setTheme] = useState(currentTheme);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch {
        // Storage can be blocked. The theme then lasts until the page is reloaded.
      }
      flushSync(() => setTheme(next));
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The browser fades between the two themes. index.css turns that into a growing circle.
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
    else apply();
  }

  return { theme, toggleTheme };
}
