import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export const AdminAuthGuard: React.FC<AdminAuthGuardProps> = ({ children }) => {
  const location = useLocation();
  const { isAdmin, checking } = useAdminAuth();

  // 有令牌时先向服务端确认会话，未确认前不渲染后台页面，避免「没登录也进了后台」
  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center gap-2 text-gray-500 text-[14px]">
          <span className="w-4 h-4 border-2 border-gray-300 border-t-[#3182ce] rounded-full animate-spin" />
          正在校验后台登录状态…
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const redirectPath = location.pathname + location.search;
    return (
      <Navigate
        to={`/admin/login?redirect=${encodeURIComponent(redirectPath)}`}
        replace
      />
    );
  }

  return <>{children}</>;
};

export default AdminAuthGuard;
