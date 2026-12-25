import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setSessionEndedHandler } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  // The cookie is hidden from scripts, so ask the server who is logged in.
  const loadUser = useCallback(async () => {
    try {
      const data = await api('/auth/me');
      setUser(data.user);
      setStatus('ready');
    } catch (error) {
      setUser(null);
      // 401 only means "not logged in". Anything else is a real problem.
      setStatus(error.status === 401 ? 'ready' : 'error');
    }
  }, []);

  useEffect(() => {
    setSessionEndedHandler(() => setUser(null));
    loadUser();
  }, [loadUser]);

  // The page can open before the API is ready, so keep trying until it answers.
  useEffect(() => {
    if (status !== 'error') return undefined;
    const timer = setInterval(loadUser, 2000);
    return () => clearInterval(timer);
  }, [status, loadUser]);

  async function login(values) {
    const data = await api('/auth/login', { method: 'POST', body: values });
    setUser(data.user);
  }

  async function register(values) {
    const data = await api('/auth/register', { method: 'POST', body: values });
    setUser(data.user);
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  }

  return (
    <AuthContext value={{ user, status, loadUser, login, register, logout }}>{children}</AuthContext>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
