import { useCallback, useEffect, useRef } from 'react';
import { useBlocker } from 'react-router-dom';

/** While `active`, the browser asks before the page is reloaded or closed. */
export function useUnloadWarning(active) {
  useEffect(() => {
    if (!active) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);
}

/**
 * Holds back every way out of a page with unsaved input. While a navigation is waiting, `isLeaving` is true;
 * answer it with `stay()` or `leave()`. Call `release()` before navigating away after a save.
 */
export default function useUnsavedPage(isDirty) {
  const released = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && !released.current && currentLocation.pathname !== nextLocation.pathname
  );
  useUnloadWarning(isDirty);

  const release = useCallback(() => {
    released.current = true;
  }, []);

  return { isLeaving: blocker.state === 'blocked', stay: blocker.reset, leave: blocker.proceed, release };
}
