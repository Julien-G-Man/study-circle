import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authApi from '../api/auth.js';
import { onUnauthenticated } from '../api/client.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: true, error: null });

  const loadUser = useCallback(async () => {
    setState({ user: null, loading: true, error: null });
    try {
      setState({ user: await authApi.fetchCurrentUser(), loading: false, error: null });
    } catch (error) {
      setState({ user: null, loading: false, error: error.code === 'UNAUTHENTICATED' ? null : error });
    }
  }, []);

  useEffect(() => {
    onUnauthenticated(() => setState((current) => ({ ...current, user: null })));
    loadUser();
  }, [loadUser]);

  const setUser = (user) => setState({ user, loading: false, error: null });
  const value = {
    ...state,
    retry: loadUser,
    register: async (details) => setUser(await authApi.register(details)),
    login: async (credentials) => setUser(await authApi.login(credentials)),
    logout: async () => {
      await authApi.logout();
      setUser(null);
    },
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}
