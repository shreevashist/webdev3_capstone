import { createContext, useContext, useEffect, useState } from 'react';
import { api, tokens } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the session on page load
  useEffect(() => {
    (async () => {
      if (tokens.access) {
        try {
          const data = await api('/auth/me');
          setUser(data.user);
        } catch {
          tokens.clear();
        }
      }
      setLoading(false);
    })();
  }, []);

  const login = async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password }, auth: false });
    tokens.set(data);
    setUser(data.user);
    return data.user;
  };

  const register = (form) => api('/auth/register', { method: 'POST', body: form, auth: false });

  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    tokens.clear();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
