// Permission definitions shared between frontend route/UI guards and backend API handlers
// for SomBill ERP System (6 Roles, Multi-Tenant SaaS).
import { ROLES, type UserRole } from './roles';

export interface StaffPermissionOverrides {
  can_apply_discount: boolean;
  max_discount_percent: number;
  can_process_returns: boolean;
  can_accept_partial_payment: boolean;
  can_register_customers: boolean;
}

export type CashierPermissions = StaffPermissionOverrides;

export const DEFAULT_CASHIER_PERMISSIONS: StaffPermissionOverrides = {
  can_apply_discount: false,
  max_discount_percent: 0,
  can_process_returns: false,
  can_accept_partial_payment: false,
  can_register_customers: true,
};

export const PERMISSIONS = {
  // Platform / SaaS Super Admin
  MANAGE_TENANTS: 'platform:tenants:manage',
  MANAGE_PLANS: 'platform:plans:manage',
  VIEW_PLATFORM_ANALYTICS: 'platform:analytics:view',

  // Organization & Branches
  MANAGE_ORGANIZATION: 'org:manage',
  MANAGE_BRANCHES: 'branches:manage',

  // Dashboards & Reports
  VIEW_MANAGER_DASHBOARD: 'dashboard:manager:view',
  VIEW_FINANCIAL_REPORTS: 'reports:financial:view',

  // Catalog & Inventory & Multi-Branch Transfers
  MANAGE_PRODUCTS: 'products:manage',
  VIEW_PRODUCTS: 'products:view',
  MANAGE_INVENTORY: 'inventory:manage',
  MANAGE_STOCK_TRANSFERS: 'inventory:transfers:manage',

  // Purchasing & Suppliers
  MANAGE_PURCHASES: 'purchases:manage',
  MANAGE_SUPPLIERS: 'suppliers:manage',

  // Sales, Wholesale, Quotations & POS
  USE_POS: 'pos:use',
  CREATE_WHOLESALE_SALE: 'sales:wholesale:create',
  MANAGE_QUOTATIONS: 'quotations:manage',
  VIEW_ALL_SALES: 'sales:all:view',
  VIEW_OWN_SALES: 'sales:own:view',
  APPROVE_RETURNS: 'returns:approve',
  REQUEST_RETURNS: 'returns:request',

  // Customers, CRM & Payments
  MANAGE_CUSTOMERS: 'customers:manage',
  RECORD_INBOUND_PAYMENT: 'payments:inbound:create',
  RECORD_OUTBOUND_PAYMENT: 'payments:outbound:create',

  // Accounting, Expenses, HR & Payroll
  MANAGE_ACCOUNTING: 'accounting:manage',
  MANAGE_EXPENSES: 'expenses:manage',
  MANAGE_HR_PAYROLL: 'hr:payroll:manage',

  // Staff, WhatsApp & Settings
  MANAGE_EMPLOYEES: 'employees:manage',
  MANAGE_WHATSAPP: 'whatsapp:manage',
  MANAGE_SETTINGS: 'settings:manage',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),

  [ROLES.MANAGER]: [
    PERMISSIONS.MANAGE_ORGANIZATION,
    PERMISSIONS.MANAGE_BRANCHES,
    PERMISSIONS.VIEW_MANAGER_DASHBOARD,
    PERMISSIONS.VIEW_FINANCIAL_REPORTS,
    PERMISSIONS.MANAGE_PRODUCTS,
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.MANAGE_INVENTORY,
    PERMISSIONS.MANAGE_STOCK_TRANSFERS,
    PERMISSIONS.MANAGE_PURCHASES,
    PERMISSIONS.MANAGE_SUPPLIERS,
    PERMISSIONS.USE_POS,
    PERMISSIONS.CREATE_WHOLESALE_SALE,
    PERMISSIONS.MANAGE_QUOTATIONS,
    PERMISSIONS.VIEW_ALL_SALES,
    PERMISSIONS.VIEW_OWN_SALES,
    PERMISSIONS.APPROVE_RETURNS,
    PERMISSIONS.REQUEST_RETURNS,
    PERMISSIONS.MANAGE_CUSTOMERS,
    PERMISSIONS.RECORD_INBOUND_PAYMENT,
    PERMISSIONS.RECORD_OUTBOUND_PAYMENT,
    PERMISSIONS.MANAGE_ACCOUNTING,
    PERMISSIONS.MANAGE_EXPENSES,
    PERMISSIONS.MANAGE_HR_PAYROLL,
    PERMISSIONS.MANAGE_EMPLOYEES,
    PERMISSIONS.MANAGE_WHATSAPP,
    PERMISSIONS.MANAGE_SETTINGS,
  ],

  [ROLES.CASHIER]: [
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.USE_POS,
    PERMISSIONS.VIEW_OWN_SALES,
    PERMISSIONS.REQUEST_RETURNS,
    PERMISSIONS.RECORD_INBOUND_PAYMENT,
  ],

  [ROLES.ACCOUNTANT]: [
    PERMISSIONS.VIEW_FINANCIAL_REPORTS,
    PERMISSIONS.VIEW_ALL_SALES,
    PERMISSIONS.MANAGE_ACCOUNTING,
    PERMISSIONS.MANAGE_EXPENSES,
    PERMISSIONS.RECORD_INBOUND_PAYMENT,
    PERMISSIONS.RECORD_OUTBOUND_PAYMENT,
    PERMISSIONS.MANAGE_HR_PAYROLL,
  ],

  [ROLES.INVENTORY_MANAGER]: [
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.MANAGE_PRODUCTS,
    PERMISSIONS.MANAGE_INVENTORY,
    PERMISSIONS.MANAGE_STOCK_TRANSFERS,
    PERMISSIONS.MANAGE_PURCHASES,
    PERMISSIONS.MANAGE_SUPPLIERS,
  ],

  [ROLES.SALES_PERSON]: [
    PERMISSIONS.VIEW_PRODUCTS,
    PERMISSIONS.CREATE_WHOLESALE_SALE,
    PERMISSIONS.MANAGE_QUOTATIONS,
    PERMISSIONS.VIEW_OWN_SALES,
    PERMISSIONS.MANAGE_CUSTOMERS,
    PERMISSIONS.RECORD_INBOUND_PAYMENT,
    PERMISSIONS.MANAGE_WHATSAPP,
  ],
};

export function roleHasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
