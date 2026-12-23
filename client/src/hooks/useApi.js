import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

// Loads data for a page. Keeps the old data on screen while new data loads.
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true; // ignore answers that arrive after the path has changed
    setState((previous) => ({ ...previous, error: null, loading: true }));
    api(path).then(
      (data) => current && setState({ data, error: null, loading: false }),
      (error) => current && setState({ data: null, error, loading: false }),
    );
    return () => {
      current = false;
    };
  }, [path, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const setData = useCallback((data) => setState({ data, error: null, loading: false }), []);
  return { ...state, reload, setData };
}
