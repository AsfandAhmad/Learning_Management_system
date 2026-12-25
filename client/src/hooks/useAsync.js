import { useCallback, useEffect, useRef, useState } from 'react';

const LOADING = { data: null, loading: true, error: null };

/**
 * Runs `fn` on mount and whenever `deps` change.
 * `loading` is true only while there is nothing to show: `reload()` keeps the current
 * data on screen, so refreshing after a save does not replace the page with a spinner.
 */
export default function useAsync(fn, deps = []) {
  const [state, setState] = useState(LOADING);
  const latestFn = useRef(fn);
  const latestRun = useRef(0);

  useEffect(() => {
    latestFn.current = fn;
  });

  const run = useCallback(async () => {
    const id = ++latestRun.current;
    const isCurrent = () => id === latestRun.current;
    try {
      const data = await latestFn.current();
      if (isCurrent()) setState({ data, loading: false, error: null });
    } catch (error) {
      if (isCurrent()) setState((current) => ({ ...current, loading: false, error }));
    }
  }, []);

  const reload = useCallback(() => {
    setState(({ data }) => ({ data, loading: data === null, error: null }));
    return run();
  }, [run]);

  useEffect(() => {
    setState(LOADING);
    run();
    return () => {
      latestRun.current += 1;
    };
    // The caller owns `deps`, exactly as with useEffect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload };
}
