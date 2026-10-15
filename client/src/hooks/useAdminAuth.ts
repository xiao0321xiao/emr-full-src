import { useState, useEffect, useCallback } from 'react';

const TOKEN_KEY = 'admin_token';
const USERNAME_KEY = 'admin_username';

export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem(TOKEN_KEY);
  });

  const [adminUsername, setAdminUsername] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(USERNAME_KEY);
  });

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    setIsAdmin(!!token);
    setAdminUsername(localStorage.getItem(USERNAME_KEY));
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
    setIsAdmin(false);
    setAdminUsername(null);
  }, []);

  return { isAdmin, adminUsername, login, logout };
}
