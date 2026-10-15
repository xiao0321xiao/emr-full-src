import { useState, useEffect, useCallback } from 'react';

const TOKEN_KEY = 'user_token';
const USERNAME_KEY = 'user_username';
const AUTH_CHANGE_EVENT = 'app-auth-change';

function readToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function readUsername(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(USERNAME_KEY);
}

export function useUserAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => !!readToken());
  const [username, setUsername] = useState<string | null>(() => readUsername());

  useEffect(() => {
    const syncFromStorage = (): void => {
      setIsLoggedIn(!!readToken());
      setUsername(readUsername());
    };

    syncFromStorage();
    window.addEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  const login = useCallback((token: string, uname: string) => {
    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.setItem(USERNAME_KEY, uname);
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USERNAME_KEY);
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }, []);

  return { isLoggedIn, username, login, logout };
}
