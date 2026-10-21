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
const CURRENT_DATA_VERSION = '2';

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
    try {
      const savedVersion = localStorage.getItem(DATA_VERSION_KEY);
      if (savedVersion !== CURRENT_DATA_VERSION) {
        clearHisBusinessData();
      }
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
