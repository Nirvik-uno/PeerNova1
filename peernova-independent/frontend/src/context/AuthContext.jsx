import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem('peernova_token');
      if (!token) { setLoading(false); return; }
      try { const { data } = await api.get('/auth/me'); setUser(data.user); }
      catch { localStorage.removeItem('peernova_token'); setUser(null); }
      finally { setLoading(false); }
    };
    load();
    const expired = () => setUser(null);
    window.addEventListener('peernova:auth-expired', expired);
    return () => window.removeEventListener('peernova:auth-expired', expired);
  }, []);
  const value = useMemo(() => ({ user, loading,
    async login(credentials) { const { data } = await api.post('/auth/login', credentials); localStorage.setItem('peernova_token', data.token); setUser(data.user); return data.user; },
    async register(details) { const { data } = await api.post('/auth/register', details); localStorage.setItem('peernova_token', data.token); setUser(data.user); return data.user; },
    async claim(details) { const { data } = await api.post('/auth/claim-migrated-account', details); localStorage.setItem('peernova_token', data.token); setUser(data.user); return data.user; },
    logout() { localStorage.removeItem('peernova_token'); setUser(null); }
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
