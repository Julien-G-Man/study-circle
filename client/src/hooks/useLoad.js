import { useCallback, useEffect, useState } from 'react';

/** Loads data when `load` changes. Wrap `load` in useCallback so that it changes only with its inputs. */
export function useLoad(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const update = (next) => active && setState(next);

    setState((current) => ({ ...current, error: null, loading: true }));
    load().then(
      (data) => update({ data, error: null, loading: false }),
      (error) => update({ data: null, error, loading: false }),
    );
    // A slow reply to an earlier request must not replace a newer one.
    return () => {
      active = false;
    };
  }, [load, version]);

  return { ...state, reload: useCallback(() => setVersion((current) => current + 1), []) };
}
