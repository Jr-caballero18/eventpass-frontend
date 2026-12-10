import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, tokenStore } from '../api/client';
import type { Session, User } from '../api/types';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

interface AuthState {
  user: User | null;
  loading: boolean; // true mientras se valida el token guardado
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const saveSession = (session: Session) => {
    tokenStore.set(session.token);
    setUser(session.user);
  };

  // Al abrir la app: si hay token, se verifica con GET /auth/verify
  // (el gateway pregunta a auth-ms y regresa un token renovado)
  useEffect(() => {
    if (!tokenStore.get()) {
      setLoading(false);
      return;
    }
    api<Session>('/auth/verify')
      .then(saveSession)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    saveSession(await api<Session>('/auth/login', { method: 'POST', body: { email, password } }));
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    saveSession(await api<Session>('/auth/register', { method: 'POST', body: data }));
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
