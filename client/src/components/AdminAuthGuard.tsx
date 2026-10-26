import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export const AdminAuthGuard: React.FC<AdminAuthGuardProps> = ({ children }) => {
  const location = useLocation();
  const { isAdmin } = useAdminAuth();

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
