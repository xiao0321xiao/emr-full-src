import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Settings, LogOut, FileText, User, BookOpen, Stethoscope, Building2 } from 'lucide-react';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import { getUserProfile } from '@client/src/api';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Image } from '@client/src/components/ui/image';

const DEFAULT_AVATAR = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%233182ce"/><circle cx="20" cy="16" r="6" fill="white"/><path d="M8 34c2-6 8-9 12-9s10 3 12 9" fill="white"/></svg>';

const Layout = () => {
  const navigate = useNavigate();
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
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20 print:hidden" data-print="hide">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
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
            <h1 className="text-base md:text-lg font-bold text-[#1a202c]">
              心理测评助手
            </h1>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/encyclopedia"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors"
            >
              <BookOpen size={16} strokeWidth={2} />
              <span className="hidden sm:inline">百科</span>
            </Link>
            <Link
              to="/clinic"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors"
            >
              <Stethoscope size={16} strokeWidth={2} />
              <span className="hidden sm:inline">模拟门诊</span>
            </Link>
            <Link
              to="/his/dashboard"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors"
            >
              <Building2 size={16} strokeWidth={2} />
              <span className="hidden sm:inline">HIS系统</span>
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
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#3182ce] font-medium rounded-lg hover:bg-[#ebf8ff] transition-colors"
              >
                <User size={16} strokeWidth={2} />
                <span>登录/注册</span>
              </Link>
            )}

            {/* 管理员入口（保留原有） */}
            <Link
              to="/admin/login"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#4a5568] hover:text-[#3182ce] rounded-lg hover:bg-[#ebf8ff] transition-colors"
            >
              <Settings size={16} strokeWidth={2} />
              <span className="hidden sm:inline">管理</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
