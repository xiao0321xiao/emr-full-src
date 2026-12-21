import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Settings, LogOut, FileText, User, Building2, AlertTriangle, Home } from 'lucide-react';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import { getUserProfile } from '@client/src/api';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Image } from '@client/src/components/ui/image';
import { ErrorBoundary } from './ErrorBoundary';
import { Button } from '@client/src/components/ui/button';
import { ThemeToggle } from './ThemeToggle';

const DEFAULT_AVATAR = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%233182ce"/><circle cx="20" cy="16" r="6" fill="white"/><path d="M8 34c2-6 8-9 12-9s10 3 12 9" fill="white"/></svg>';

const Layout = () => {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  /* 票据查验是扫码对外页，不挂心理测评导航栏；
     患者端「自助量表检查」进入填表/作答页时同样不显示顶部「心理测评」栏 */
  const hideHeader = /^\/invoice-verify\/?$/.test(pathname)
    || /^\/clinic\/assessment-task\/?$/.test(pathname)
    || (/^\/assessment\/[^/]+$/.test(pathname) && new URLSearchParams(search).get('from') === 'portal');
  const { isLoggedIn, username, logout: userLogout } = useUserAuth();
  const [avatarUrl, setAvatarUrl] = useState<string>('');

  const loadAvatar = () => {
    if (!isLoggedIn) {
      setAvatarUrl('');
      return;
    }
    let cancelled = false;
    getUserProfile()
      .then((p) => {
        if (cancelled) return;
        setAvatarUrl(p.avatarUrl || '');
      })
      .catch((err: unknown) => {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 401) return;
        logger.error('获取用户头像失败', err);
      });
    return () => {
      cancelled = true;
    };
  };

  useEffect(() => {
    const cleanup = loadAvatar();
    const handleProfileUpdate = () => {
      loadAvatar();
    };
    window.addEventListener('app-profile-updated', handleProfileUpdate);
    return () => {
      cleanup?.();
      window.removeEventListener('app-profile-updated', handleProfileUpdate);
    };
  }, [isLoggedIn]);

  const handleLogout = () => {
    userLogout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#f7fafc] flex flex-col">
      <header
        className="bg-white border-b border-gray-200 sticky top-0 z-20 print:hidden"
        data-print="hide"
        style={hideHeader ? { display: 'none' } : undefined}
      >
        <div className="max-w-[960px] mx-auto px-2 sm:px-4 md:px-6 h-14 flex items-center justify-between gap-2">
          <Link to="/" className="flex min-w-0 items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#3182ce] flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <h1 className="text-[15px] sm:text-base md:text-lg font-bold text-[#1a202c] whitespace-nowrap">
              心理测评
            </h1>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <Link
              to="/hospital"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors whitespace-nowrap"
            >
              <Building2 size={16} strokeWidth={2} />
              <span>HIS系统</span>
            </Link>
            {/* 用户入口 */}
            {isLoggedIn ? (
              <div className="flex items-center gap-1">
                <Link
                  to="/user/my-records"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors"
                >
                  <FileText size={16} strokeWidth={2} />
                  <span className="hidden sm:inline">我的记录</span>
                </Link>
                <Link
                  to="/user/profile"
                  className="flex items-center gap-2 px-2 py-1.5 text-sm text-[#3182ce] hover:bg-[#ebf8ff] rounded-lg transition-colors"
                  title="个人资料"
                >
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt="头像"
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <Image
                      src={DEFAULT_AVATAR}
                      alt="默认头像"
                      className="w-6 h-6 rounded-full"
                    />
                  )}
                  <span className="hidden sm:inline max-w-[80px] truncate">
                    {username}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#c53030] rounded-md hover:bg-[#f7fafc] transition-colors"
                  aria-label="退出登录"
                >
                  <LogOut size={16} strokeWidth={2} />
                  <span className="hidden sm:inline">退出</span>
                </button>
              </div>
            ) : (
              <Link
                to="/user/login"
                className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-sm text-[#3182ce] font-medium rounded-lg hover:bg-[#ebf8ff] transition-colors whitespace-nowrap"
              >
                <User size={16} strokeWidth={2} />
                <span className="whitespace-nowrap">登录/注册</span>
              </Link>
            )}

            {/* 管理员入口（保留原有） */}
            <Link
              to="/admin/login"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors whitespace-nowrap"
            >
              <Settings size={16} strokeWidth={2} />
              <span>管理</span>
            </Link>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <ErrorBoundary
          fallback={
            <div className="min-h-96 flex items-center justify-center p-4">
              <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-slate-200 p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-6 h-6 text-amber-600" />
                </div>
                <h2 className="text-lg font-semibold text-slate-800 mb-2">页面加载遇到问题</h2>
                <p className="text-sm text-slate-500 mb-4">当前页面渲染时出现异常，您可以返回首页或使用上方导航继续使用其他功能。</p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={() => window.location.reload()} variant="outline" size="sm">刷新重试</Button>
                  <Link to="/"><Button size="sm" className="gap-1"><Home className="w-4 h-4" />返回首页</Button></Link>
                </div>
              </div>
            </div>
          }
        >
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
};

export default Layout;
