import { useSyncExternalStore } from 'react';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

const subscribeToReducedMotion = (notify) => {
  reducedMotionQuery.addEventListener('change', notify);
  return () => reducedMotionQuery.removeEventListener('change', notify);
};

const subscribeToVisibility = (notify) => {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
};

export const usePrefersReducedMotion = () =>
  useSyncExternalStore(subscribeToReducedMotion, () => reducedMotionQuery.matches);

/** False while the browser tab is in the background. */
export const usePageVisible = () => useSyncExternalStore(subscribeToVisibility, () => !document.hidden);
