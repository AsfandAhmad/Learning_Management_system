import { useSyncExternalStore } from 'react';

const THEME_KEY = 'theme';
// The page colour of each theme, for the browser's own toolbar.
const TOOLBAR_COLORS = { dark: '#0e0820', light: '#f3eeff' };

const listeners = new Set();
const root = document.documentElement;

// index.html has already put the remembered theme on <html>.
const getTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

function applyTheme(theme) {
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TOOLBAR_COLORS[theme]);
  listeners.forEach((notify) => notify());
}

// Fires when another tab changes the theme.
window.addEventListener('storage', ({ key, newValue }) => {
  if (key === THEME_KEY) applyTheme(newValue === 'light' ? 'light' : 'dark');
});

function subscribe(notify) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

function toggleTheme() {
  const next = getTheme() === 'light' ? 'dark' : 'light';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

/** `theme` is 'dark' or 'light'. */
export default function useTheme() {
  return { theme: useSyncExternalStore(subscribe, getTheme), toggleTheme };
}
