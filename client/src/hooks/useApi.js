import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

const REFRESH_MS = 10000;

// Loads data for a page. Keeps the old data on screen while new data loads.
// With `live: true` it also refreshes every 10 seconds while the tab is visible,
// and `stale` says that the latest refresh failed.
export function useApi(path, { live = false } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true, stale: false });
  const [attempt, setAttempt] = useState(0);
  // Goes up whenever the data is replaced, so a slow refresh cannot undo a newer change.
  const version = useRef(0);

  const show = useCallback((data) => {
    version.current += 1;
    setState({ data, error: null, loading: false, stale: false });
  }, []);

  useEffect(() => {
    let current = true; // ignore answers that arrive after the path has changed
    setState((previous) => ({ ...previous, error: null, loading: true }));
    api(path).then(
      (data) => current && show(data),
      (error) => current && setState({ data: null, error, loading: false, stale: false }),
    );
    return () => {
      current = false;
    };
  }, [path, attempt, show]);

  useEffect(() => {
    if (!live) return undefined;
    let current = true;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      const before = version.current;
      try {
        const data = await api(path);
        if (current && version.current === before) show(data);
      } catch {
        // Keep showing the data we have. The next refresh tries again.
        if (current) setState((previous) => ({ ...previous, stale: true }));
      }
    }, REFRESH_MS);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [path, live, show]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload, setData: show };
}
