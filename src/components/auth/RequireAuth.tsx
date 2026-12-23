// Route-level JWT + RBAC guard for SomBill ERP dashboards.
// Strictly verifies the token against Supabase PostgreSQL (/api/v1/auth/me) so disabled/deleted users are blocked immediately.
import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useSession } from '@/stores/session';
import { authApi, roleToDashboardRoute, type BackendRole } from '@/lib/sombill-api';
import { IdleLockGuard } from './IdleLockGuard';
import { SubscriptionGuard } from './SubscriptionGuard';
import { SomBillAiCopilot } from '@/components/shared/SomBillAiCopilot';

interface RequireAuthProps {
  allowedRoles?: BackendRole[];
  children: ReactNode;
}

export function RequireAuth({ allowedRoles, children }: RequireAuthProps) {
  const { isAuthenticated, user, session, setSession } = useSession();
  const location = useLocation();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !session?.accessToken) {
      setVerified(true);
      return;
    }
    authApi
      .me()
      .then((res) => {
        if (!active) return;
        setSession({
          ...session,
          user: res.user,
          organization: res.organization,
        });
        setVerified(true);
      })
      .catch(() => {
        if (!active) return;
        setSession(null);
        setVerified(true);
      });
    return () => {
      active = false;
    };
    // Re-verify once when accessToken changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.accessToken]);

  if (!isAuthenticated || !user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (!verified) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="size-12 animate-spin rounded-2xl border-4 border-accent/30 border-t-accent" />
          <p className="text-xs font-semibold text-muted">Verifying session…</p>
        </div>
      </div>
    );
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Super admins and owners can inspect tenant dashboards; everyone else returns to their home.
    if (user.role !== 'super_admin' && !(user.role === 'owner' && !allowedRoles.includes('super_admin'))) {
      return <Navigate to={roleToDashboardRoute(user.role)} replace />;
    }
  }

  return (
    <SubscriptionGuard>
      <IdleLockGuard>
        {children}
        <SomBillAiCopilot />
      </IdleLockGuard>
    </SubscriptionGuard>
  );
}
