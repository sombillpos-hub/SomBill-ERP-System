// Role- and permission-aware route guard for protected Manager and Cashier routes.
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ROLES, type UserRole } from '@shared/constants/roles';
import type { Permission } from '@shared/constants/permissions';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store/auth.store';
import { usePermissions } from '@/hooks/usePermissions';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: readonly UserRole[];
  requiredPermission?: Permission;
}

export function ProtectedRoute({
  children,
  allowedRoles,
  requiredPermission,
}: ProtectedRouteProps) {
  const location = useLocation();
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const { can } = usePermissions();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Verifying session...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackRoute =
      user.role === ROLES.MANAGER ? ROUTES.MANAGER.DASHBOARD : ROUTES.CASHIER.POS;
    return <Navigate to={fallbackRoute} replace />;
  }

  if (requiredPermission && !can(requiredPermission)) {
    const fallbackRoute =
      user.role === ROLES.MANAGER ? ROUTES.MANAGER.DASHBOARD : ROUTES.CASHIER.POS;
    return <Navigate to={fallbackRoute} replace />;
  }

  return <>{children}</>;
}
