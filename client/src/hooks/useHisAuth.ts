import { useState, useEffect, useCallback } from 'react';
import type { HisUser, HisLoginRequest } from '@shared/api.interface';
import * as hisApi from '@client/src/api/his';

const TOKEN_KEY = 'his_token';
const USER_KEY = 'his_user';

interface UseHisAuthResult {
  token: string | null;
  currentUser: HisUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<HisUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export function useHisAuth(): UseHisAuthResult {
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<HisUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // 初始化：从 localStorage 读取
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedUser = localStorage.getItem(USER_KEY);
      if (savedToken) {
        setToken(savedToken);
      }
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser) as HisUser);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<HisUser> => {
    const data: HisLoginRequest = { username: username.trim(), password };
    const result = await hisApi.login(data);
    setToken(result.token);
    setCurrentUser(result.user);
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    return result.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await hisApi.logout();
    } catch {
      // ignore server errors, still clear local state
    }
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  const refreshUser = useCallback(async (): Promise<void> => {
    const user = await hisApi.getMe();
    setCurrentUser(user);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }, []);

  return {
    token,
    currentUser,
    isAuthenticated: !!token,
    loading,
    login,
    logout,
    refreshUser,
  };
}

export default useHisAuth;
