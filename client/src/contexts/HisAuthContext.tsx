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
const DATA_VERSION_KEY = 'his_data_version';
const CURRENT_DATA_VERSION = '3';

const HIS_DATA_KEYS = [
  'his_outpatient_records',
  'his_clinic_queue',
  'his_current_dept',
  'his_managed_patients',
  'his_admission_certificates',
  'his_inpatient_orders',
  'his_emergency_patients',
  'his_audit_logs',
  'his_announcements',
  'his_operation_logs',
  'his_insurance_settlements',
  'his_insurance_catalog',
  'his_insurance_policy',
  'his_inventory_orders',
  'his_system_dict',
  'his_departments_full',
  'his_departments_extra',
  'his_scale_tasks',
  'his_outpatient_fee_detail',
];

function clearHisBusinessData(): void {
  for (const key of HIS_DATA_KEYS) {
    localStorage.removeItem(key);
  }
  localStorage.setItem(DATA_VERSION_KEY, CURRENT_DATA_VERSION);
}

export function HisAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<HisUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        /* 旧版本把登录态存在 localStorage，升级后先清掉，避免“重开仍免登录”。 */
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);

        const savedVersion = localStorage.getItem(DATA_VERSION_KEY);
        if (savedVersion !== CURRENT_DATA_VERSION) {
          clearHisBusinessData();
        }
        const savedToken = sessionStorage.getItem(TOKEN_KEY);
        if (!savedToken) {
          if (!cancelled) setLoading(false);
          return;
        }
        /* 令牌必须回服务端校验：账号被删、被停用或服务重启后失效，都不能继续用。 */
        const me = await hisApi.getMe();
        if (cancelled) return;
        setToken(savedToken);
        setUser(me);
        sessionStorage.setItem(USER_KEY, JSON.stringify(me));
      } catch {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
        if (!cancelled) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    try {
      const result = await hisApi.login({ username: username.trim(), password });
      setToken(result.token);
      setUser(result.user);
      sessionStorage.setItem(TOKEN_KEY, result.token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(result.user));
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
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }, []);

  /* 定时心跳：管理员在云端停用/删除账号后，正在使用的这台机器会被立刻踢下线。
     45 秒一次；云端不可达（断网）不踢人，只在明确返回无效时下线。 */
  useEffect(() => {
    if (!token) return;
    let stopped = false;
    const tick = async () => {
      if (stopped) return;
      try {
        const result = await hisApi.heartbeat();
        if (!result.valid) {
          sessionStorage.removeItem(TOKEN_KEY);
          sessionStorage.removeItem(USER_KEY);
          sessionStorage.setItem('his_kick_reason', result.message || '账号已被停用，请联系管理员');
          setToken(null);
          setUser(null);
          if (window.location.pathname !== '/his/login') {
            window.location.replace('/his/login?kicked=1');
          }
        }
      } catch {
        /* 网络异常：视为仍然有效，不打断正在使用的人 */
      }
    };
    const timer = window.setInterval(tick, 45000);
    const firstRun = window.setTimeout(tick, 8000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.clearTimeout(firstRun);
    };
  }, [token]);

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
