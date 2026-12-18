// Role and permission check hook for all 6 SomBill ERP roles.
import { ROLES, type UserRole } from '@shared/constants/roles';
import {
  DEFAULT_CASHIER_PERMISSIONS,
  roleHasPermission,
  type Permission,
  type StaffPermissionOverrides,
} from '@shared/constants/permissions';
import { useAuthStore } from '@/store/auth.store';

export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  const role: UserRole | null = user?.role ?? null;
  const cashierPermissions: StaffPermissionOverrides =
    user?.permissions ?? DEFAULT_CASHIER_PERMISSIONS;

  const isSuperAdmin = role === ROLES.SUPER_ADMIN;
  const isManager = role === ROLES.MANAGER;
  const isCashier = role === ROLES.CASHIER;
  const isAccountant = role === ROLES.ACCOUNTANT;
  const isInventoryManager = role === ROLES.INVENTORY_MANAGER;
  const isSalesPerson = role === ROLES.SALES_PERSON;

  const can = (permission: Permission): boolean => {
    if (!role || !user?.isActive) return false;
    return roleHasPermission(role, permission);
  };

  return {
    role,
    isSuperAdmin,
    isManager,
    isCashier,
    isAccountant,
    isInventoryManager,
    isSalesPerson,
    can,
    cashierPermissions,
  };
}
