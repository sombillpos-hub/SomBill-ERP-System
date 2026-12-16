// Role and permission check hook for Manager and Cashier UI guards.
import { ROLES, type UserRole } from '@shared/constants/roles';
import {
  DEFAULT_CASHIER_PERMISSIONS,
  roleHasPermission,
  type CashierPermissions,
  type Permission,
} from '@shared/constants/permissions';
import { useAuthStore } from '@/store/auth.store';

export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  const role: UserRole | null = user?.role ?? null;
  const cashierPermissions: CashierPermissions =
    user?.permissions ?? DEFAULT_CASHIER_PERMISSIONS;

  const isManager = role === ROLES.MANAGER;
  const isCashier = role === ROLES.CASHIER;

  const can = (permission: Permission): boolean => {
    if (!role || !user?.isActive) return false;
    return roleHasPermission(role, permission);
  };

  return {
    role,
    isManager,
    isCashier,
    can,
    cashierPermissions,
  };
}
