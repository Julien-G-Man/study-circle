import { useState } from 'react';

/** Runs a user action and tracks its progress and failure. `run` resolves to true on success. */
export function useAction() {
  const [state, setState] = useState({ pending: false, error: null });

  async function run(action) {
    setState({ pending: true, error: null });
    try {
      await action();
      setState({ pending: false, error: null });
      return true;
    } catch (error) {
      setState({ pending: false, error });
      return false;
    }
  }
  return { ...state, run };
}
