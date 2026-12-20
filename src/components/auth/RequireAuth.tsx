// Route-level JWT + RBAC guard for SomBill ERP dashboards.
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useSession } from '@/stores/session';
import { roleToDashboardRoute, type BackendRole } from '@/lib/sombill-api';

interface RequireAuthProps {
  allowedRoles?: BackendRole[];
  children: ReactNode;
}

export function RequireAuth({ allowedRoles, children }: RequireAuthProps) {
  const { isAuthenticated, user } = useSession();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Super admins and owners can inspect tenant dashboards; everyone else returns to their home.
    if (user.role !== 'super_admin' && !(user.role === 'owner' && !allowedRoles.includes('super_admin'))) {
      return <Navigate to={roleToDashboardRoute(user.role)} replace />;
    }
  }

  return <>{children}</>;
}
