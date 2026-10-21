import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { HisUser } from '@shared/api.interface';
import * as hisApi from '@client/src/api/his';

interface HisAuthContextValue {
  user: HisUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const HisAuthContext = createContext<HisAuthContextValue | null>(null);

const TOKEN_KEY = 'his_token';
const USER_KEY = 'his_user';

export function HisAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<HisUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedUser = localStorage.getItem(USER_KEY);
      if (savedToken) {
        setToken(savedToken);
      }
      if (savedUser) {
        setUser(JSON.parse(savedUser) as HisUser);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    try {
      const result = await hisApi.login({ username: username.trim(), password });
      setToken(result.token);
      setUser(result.user);
      localStorage.setItem(TOKEN_KEY, result.token);
      localStorage.setItem(USER_KEY, JSON.stringify(result.user));
      return true;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await hisApi.logout();
    } catch {
      // ignore
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  return (
    <HisAuthContext.Provider
      value={{
        user,
        isAuthenticated: !!token,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </HisAuthContext.Provider>
  );
}

export function useHisAuth(): HisAuthContextValue {
  const ctx = useContext(HisAuthContext);
  if (!ctx) {
    throw new Error('useHisAuth must be used within HisAuthProvider');
  }
  return ctx;
}

export function HisAuthGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useHisAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      navigate('/his/login', { replace: true, state: { from: location.pathname } });
    }
  }, [isAuthenticated, loading, navigate, location.pathname]);

  if (loading || !isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}

export default HisAuthContext;
