import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { getPublicSettings } from '@client/src/api';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import { AlertTriangle } from 'lucide-react';

interface SiteGuardProps {
  children: React.ReactNode;
}

export const SiteGuard: React.FC<SiteGuardProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn } = useUserAuth();
  const [checking, setChecking] = useState(true);
  const [siteClosed, setSiteClosed] = useState(false);
  const [requireLogin, setRequireLogin] = useState(false);

  const isAdminPath = location.pathname.startsWith('/admin');
  const isUserLoginPath = location.pathname.startsWith('/user/login');
  const isForgotPasswordPath = location.pathname.startsWith('/user/forgot-password');
  const isAuthFreePath = isUserLoginPath || isForgotPasswordPath;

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
        setRequireLogin(s.requireLogin === true);
      })
      .catch(() => {
        if (cancelled) return;
        setSiteClosed(false);
        setRequireLogin(false);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [location.pathname, isAdminPath]);

  useEffect(() => {
    if (checking) return;
    if (siteClosed) return;
    if (isAdminPath || isAuthFreePath) return;
    if (requireLogin && !isLoggedIn) {
      const redirectPath = location.pathname + location.search;
      navigate(
        `/user/login?redirect=${encodeURIComponent(redirectPath)}`,
        { replace: true, state: { redirect: redirectPath } },
      );
    }
   }, [checking, siteClosed, requireLogin, isLoggedIn, isAdminPath, isAuthFreePath, location.pathname, location.search, navigate]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7fafc]">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-[#3182ce] rounded-full animate-spin" />
      </div>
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
            心理测评助手正在进行系统维护，暂不可用。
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

   if (requireLogin && !isAdminPath && !isAuthFreePath && !isLoggedIn && checking === false) {
    const redirectPath = location.pathname + location.search;
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7fafc] px-4">
        <div className="text-center max-w-md">
          <div
            className="w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center"
            style={{ backgroundColor: '#ebf4ff' }}
          >
            <AlertTriangle className="w-8 h-8" style={{ color: '#3182ce' }} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-3">
            请先登录
          </h1>
          <p className="text-[15px] text-gray-500 leading-relaxed mb-8">
            登录后即可使用全部功能
          </p>
          <Link
            to={`/user/login?redirect=${encodeURIComponent(redirectPath)}`}
            className="inline-flex h-11 items-center justify-center rounded-md bg-[#3182ce] px-6 text-sm font-medium text-white transition-colors hover:bg-[#2c5282]"
          >
            去登录
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default SiteGuard;
