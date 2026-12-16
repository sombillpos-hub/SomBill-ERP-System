// Permission definitions shared between frontend route/UI guards and backend API handlers.
import { ROLES, type UserRole } from './roles';

export interface CashierPermissions {
  can_apply_discount: boolean;
  max_discount_percent: number;
  can_process_returns: boolean;
  can_accept_partial_payment: boolean;
  can_register_customers: boolean;
}

export const DEFAULT_CASHIER_PERMISSIONS: CashierPermissions = {
  can_apply_discount: false,
  max_discount_percent: 0,
  can_process_returns: false,
  can_accept_partial_payment: false,
  can_register_customers: true,
};

export const PERMISSIONS = {
  // Dashboard & Reports
  VIEW_MANAGER_DASHBOARD: 'dashboard:manager:view',
  VIEW_FINANCIAL_REPORTS: 'reports:financial:view',
  // Catalog & Inventory
  MANAGE_PRODUCTS: 'products:manage',
  VIEW_PRODUCTS: 'products:view',
  MANAGE_INVENTORY: 'inventory:manage',
  // Purchasing & Suppliers
  MANAGE_PURCHASES: 'purchases:manage',
  MANAGE_SUPPLIERS: 'suppliers:manage',
  // Sales & POS
  USE_POS: 'pos:use',
  CREATE_WHOLESALE_SALE: 'sales:wholesale:create',
  VIEW_ALL_SALES: 'sales:all:view',
  VIEW_OWN_SALES: 'sales:own:view',
  APPROVE_RETURNS: 'returns:approve',
  REQUEST_RETURNS: 'returns:request',
  // Customers & Payments
  MANAGE_CUSTOMERS: 'customers:manage',
  RECORD_INBOUND_PAYMENT: 'payments:inbound:create',
  RECORD_OUTBOUND_PAYMENT: 'payments:outbound:create',
  // Expenses, Employees & Settings
  MANAGE_EXPENSES: 'expenses:manage',
  MANAGE_EMPLOYEES: 'employees:manage',
  MANAGE_SETTINGS: 'settings:manage',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  [ROLES.MANAGER]: Object.values(PERMISSIONS),
  [ROLES.CASHIER]: [
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.USE_POS,
    PERMISSIONS.VIEW_OWN_SALES,
    PERMISSIONS.REQUEST_RETURNS,
    PERMISSIONS.RECORD_INBOUND_PAYMENT,
  ],
};

export function roleHasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
