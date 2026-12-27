import React, { createContext, useContext, useEffect, useState } from 'react';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDark: boolean;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = 'app-theme-mode';

function getSystemDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/* 医院系统固定浅色：平板/手机 WebView 会把系统深色透传进来，
   曾导致平板端整站变黑。这里一律强制浅色，忽略本地残留的 dark/system 设置。 */
const FORCE_LIGHT = true;

function applyTheme(mode: ThemeMode): boolean {
  if (FORCE_LIGHT) {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
    return false;
  }
  const isDark = mode === 'dark' || (mode === 'system' && getSystemDark());
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  return isDark;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    /* 固定浅色：不再读取本地保存的 dark/system，避免平板沿用旧设置整站变黑 */
    if (FORCE_LIGHT) return 'light';
    const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    return saved || 'light';
  });

  const [isDark, setIsDark] = useState<boolean>(false);

  useEffect(() => {
    const dark = applyTheme(mode);
    setIsDark(dark);
    localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setIsDark(e.matches);
      if (e.matches) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [mode]);

  const setMode = (newMode: ThemeMode) => {
    if (FORCE_LIGHT) {
      setModeState('light');
      return;
    }
    setModeState(newMode);
  };

  const toggle = () => {
    if (FORCE_LIGHT) {
      setModeState('light');
      return;
    }
    setModeState(isDark ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ mode, setMode, isDark, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
