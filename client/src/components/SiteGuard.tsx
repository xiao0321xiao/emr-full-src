import React, { useState, useEffect } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { getPublicSettings } from '@client/src/api';
import { AlertTriangle } from 'lucide-react';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';

interface SiteGuardProps {
  children: React.ReactNode;
}

/** 仅患者端与互联网医院等对外入口免登录；其余院内页面统一要求工号登录。 */
const PUBLIC_PATH_PREFIXES = ['/patient', '/portal', '/user', '/invoice-verify', '/admin', '/his/login'];

export const SiteGuard: React.FC<SiteGuardProps> = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, loading: authLoading } = useHisAuth();
  const [checking, setChecking] = useState(true);
  const [siteClosed, setSiteClosed] = useState(false);

  const isAdminPath = location.pathname.startsWith('/admin');
  const isPublicPath = PUBLIC_PATH_PREFIXES.some(
    (prefix) => location.pathname === prefix || location.pathname.startsWith(`${prefix}/`),
  );
  const requiresStaffAuth = !isAdminPath && !isPublicPath;

  useEffect(() => {
    if (isAdminPath) {
      setChecking(false);
      return;
    }
    let cancelled = false;
    getPublicSettings()
      .then((s) => {
        if (cancelled) return;
        setSiteClosed(s.siteOpen === false);
      })
      .catch(() => {
        if (cancelled) return;
        setSiteClosed(false);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [location.pathname, isAdminPath]);

  if (checking || (requiresStaffAuth && authLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7fafc]">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-[#3182ce] rounded-full animate-spin" />
      </div>
    );
  }

  if (requiresStaffAuth && !isAuthenticated) {
    return (
      <Navigate
        to="/his/login"
        replace
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
      />
    );
  }

  if (siteClosed && !isAdminPath) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7fafc] px-4">
        <div className="text-center max-w-md">
          <div
            className="w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center"
            style={{ backgroundColor: '#fef2f2' }}
          >
            <AlertTriangle className="w-8 h-8" style={{ color: '#c53030' }} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-3">
            网站维护中
          </h1>
          <p className="text-[15px] text-gray-500 leading-relaxed">
            心理测评正在进行系统维护，暂不可用。
            <br />
            给您带来不便，敬请谅解。
          </p>
          <div className="mt-8 pt-5 border-t border-gray-100">
            <Link
              to="/admin/login"
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              管理员登录
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default SiteGuard;
