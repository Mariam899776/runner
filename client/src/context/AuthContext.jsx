import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as account from '../services/account.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    account.me()
      .then((res) => { if (alive) setUser(res.data.user); })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await account.login(email, password);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await account.register(payload);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    await account.logout().catch(() => {});
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    const res = await account.me();
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const value = useMemo(() => ({
    user, loading, login, register, logout, refresh,
    isAdmin: user?.role === 'admin',
    setUser,
  }), [user, loading, login, register, logout, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth needs AuthProvider');
  return ctx;
};
