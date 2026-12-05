import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/api/client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  branchId?: string | null;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('dhrico-token');
    const stored = localStorage.getItem('dhrico-user');
    if (token && stored) {
      try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user } = res.data;
    localStorage.setItem('dhrico-token', token);
    localStorage.setItem('dhrico-user', JSON.stringify(user));
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('dhrico-token');
    localStorage.removeItem('dhrico-user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
