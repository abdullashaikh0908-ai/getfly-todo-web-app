import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('getfly_user')); } catch { return null; } });
  const [loading, setLoading] = useState(true);
  useEffect(() => { const token = localStorage.getItem('getfly_token'); if (!token) { setLoading(false); return; } api.get('/auth/me').then(({ data }) => { setUser(data.user); localStorage.setItem('getfly_user', JSON.stringify(data.user)); }).catch(() => { localStorage.removeItem('getfly_token'); localStorage.removeItem('getfly_user'); setUser(null); }).finally(() => setLoading(false)); }, []);
  const authenticate = (data) => { localStorage.setItem('getfly_token', data.token); localStorage.setItem('getfly_user', JSON.stringify(data.user)); setUser(data.user); };
  const logout = () => { localStorage.removeItem('getfly_token'); localStorage.removeItem('getfly_user'); setUser(null); };
  const updateUser = (next) => { setUser(next); localStorage.setItem('getfly_user', JSON.stringify(next)); };
  return <AuthContext.Provider value={{ user, loading, authenticate, logout, updateUser }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
