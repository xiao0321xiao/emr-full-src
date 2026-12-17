import { useState, useEffect, useCallback } from 'react';

const TOKEN_KEY = 'admin_token';
const HIS_TOKEN_KEY = 'his_token';
const USERNAME_KEY = 'admin_username';
const HIS_USER_KEY = 'his_user';

function hasAnyAdminToken(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(TOKEN_KEY) || !!localStorage.getItem(HIS_TOKEN_KEY);
}

function getAdminUsername(): string | null {
  if (typeof window === 'undefined') return null;
  const adminName = localStorage.getItem(USERNAME_KEY);
  if (adminName) return adminName;
  // 从 HIS 用户信息中取姓名
  try {
    const hisUserRaw = localStorage.getItem(HIS_USER_KEY);
    if (hisUserRaw) {
      const hisUser = JSON.parse(hisUserRaw) as { realName?: string; username?: string };
      return hisUser.realName || hisUser.username || null;
    }
  } catch {
    // ignore
  }
  return null;
}

export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => hasAnyAdminToken());

  const [adminUsername, setAdminUsername] = useState<string | null>(() =>
    getAdminUsername(),
  );

  useEffect(() => {
    const checkAuth = () => {
      setIsAdmin(hasAnyAdminToken());
      setAdminUsername(getAdminUsername());
    };
    checkAuth();
    // 监听 storage 事件（跨标签页同步）
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const login = useCallback((token: string, username: string) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USERNAME_KEY, username);
    setIsAdmin(true);
    setAdminUsername(username);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    // 同时清除 HIS 登录态，保持一致
    localStorage.removeItem(HIS_TOKEN_KEY);
    localStorage.removeItem(HIS_USER_KEY);
    setIsAdmin(false);
    setAdminUsername(null);
  }, []);

  return { isAdmin, adminUsername, login, logout };
}
