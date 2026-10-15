import { useState, useEffect, useCallback } from 'react';

const TOKEN_KEY = 'user_token';
const USERNAME_KEY = 'user_username';

export function useUserAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem(TOKEN_KEY);
  });

  const [username, setUsername] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(USERNAME_KEY);
  });

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    setIsLoggedIn(!!token);
    setUsername(localStorage.getItem(USERNAME_KEY));
  }, []);

  const login = useCallback((token: string, uname: string) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USERNAME_KEY, uname);
    setIsLoggedIn(true);
    setUsername(uname);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    setIsLoggedIn(false);
    setUsername(null);
  }, []);

  return { isLoggedIn, username, login, logout };
}
