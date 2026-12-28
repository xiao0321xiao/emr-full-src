import { useState, useEffect, useCallback } from 'react';
import { admin } from '@client/src/api';

const TOKEN_KEY = 'admin_token';
const HIS_TOKEN_KEY = 'his_token';
const USERNAME_KEY = 'admin_username';
const HIS_USER_KEY = 'his_user';

/**
 * 只有「管理员登录」发放的 admin_token 才算后台登录态。
 * 医生端/患者端的 his_token 不能当成后台通行证——那会导致没登录也能进后台，
 * 页面能打开但所有接口都是 401，看起来就是「进得去、看不到数据」。
 */
function hasAdminToken(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(TOKEN_KEY);
}

function getAdminUsername(): string | null {
  if (typeof window === 'undefined') return null;
  const adminName = localStorage.getItem(USERNAME_KEY);
  if (adminName) return adminName;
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

function clearAdminSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
}

export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => hasAdminToken());
  /** 是否正在向服务端确认会话（防止「本地有残留令牌就直接进后台」） */
  const [checking, setChecking] = useState<boolean>(() => hasAdminToken());
  const [adminUsername, setAdminUsername] = useState<string | null>(() => getAdminUsername());

  useEffect(() => {
    let cancelled = false;
    const token = typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY);

    const settle = (valid: boolean) => {
      if (cancelled) return;
      setIsAdmin(valid);
      setAdminUsername(valid ? getAdminUsername() : null);
      setChecking(false);
    };

    if (!token) {
      setIsAdmin(false);
      setChecking(false);
      return () => {
        cancelled = true;
      };
    }

    setChecking(true);
    admin
      .getMe()
      .then((res) => {
        // 后端未实现 /me 时可能返回空数组/空对象，这种情况一律按未登录处理
        const name = (res as { username?: string } | undefined)?.username;
        if (!name) throw new Error('invalid session');
        settle(true);
      })
      .catch(() => {
        clearAdminSession();
        settle(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback((token: string, username: string) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USERNAME_KEY, username);
    setIsAdmin(true);
    setChecking(false);
    setAdminUsername(username);
  }, []);

  const logout = useCallback(() => {
    clearAdminSession();
    // 同时清除 HIS 登录态，保持一致
    localStorage.removeItem(HIS_TOKEN_KEY);
    localStorage.removeItem(HIS_USER_KEY);
    setIsAdmin(false);
    setChecking(false);
    setAdminUsername(null);
  }, []);

  return { isAdmin, checking, adminUsername, login, logout };
}
