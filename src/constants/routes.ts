// Frontend route path constants for Public Website, Auth, and all 6 Role Dashboards.
import { ROLES, type UserRole } from '@shared/constants/roles';

export const ROUTES = {
  HOME: '/',
  WEBSITE: {
    HOME: '/',
    FEATURES: '/features',
    PRICING: '/pricing',
    COLLECTION: '/collection',
    PRODUCT_DETAIL: '/collection/:id',
    WHOLESALE: '/wholesale',
    ABOUT: '/about',
    CONTACT: '/contact',
  },
  LOGIN: '/login',
  REGISTER_TENANT: '/register',
  VERIFY_EMAIL: '/verify-email',
  FORGOT_PASSWORD: '/forgot-password',
  VERIFY_OTP: '/verify-otp',
  RESET_PASSWORD: '/reset-password',

  SUPER_ADMIN: {
    ROOT: '/super-admin',
    DASHBOARD: '/super-admin/dashboard',
    ORGANIZATIONS: '/super-admin/organizations',
    PLANS: '/super-admin/plans',
    SUBSCRIPTIONS: '/super-admin/subscriptions',
    ANALYTICS: '/super-admin/analytics',
    AUDIT_LOGS: '/super-admin/audit-logs',
    SETTINGS: '/super-admin/settings',
  },

  MANAGER: {
    ROOT: '/manager',
    DASHBOARD: '/manager/dashboard',
    BRANCHES: '/manager/branches',
    PRODUCTS: '/manager/products',
    CATEGORIES: '/manager/categories',
    BRANDS: '/manager/brands',
    INVENTORY: '/manager/inventory',
    STOCK_TRANSFERS: '/manager/stock-transfers',
    PURCHASES: '/manager/purchases',
    SUPPLIERS: '/manager/suppliers',
    SALES: '/manager/sales',
    QUOTATIONS: '/manager/quotations',
    CUSTOMERS: '/manager/customers',
    EXPENSES: '/manager/expenses',
    ACCOUNTING: '/manager/accounting',
    FINANCIAL: '/manager/financial',
    HR_PAYROLL: '/manager/hr-payroll',
    EMPLOYEES: '/manager/employees',
    REPORTS: '/manager/reports',
    WHATSAPP: '/manager/whatsapp',
    SETTINGS: '/manager/settings',
  },

  CASHIER: {
    ROOT: '/cashier',
    DASHBOARD: '/cashier/dashboard',
    POS: '/cashier/pos',
    SHIFTS: '/cashier/shifts',
    PRODUCTS: '/cashier/products',
    SALES_HISTORY: '/cashier/sales-history',
    RECEIPTS: '/cashier/receipts',
    CUSTOMERS: '/cashier/customers',
    RETURNS: '/cashier/returns',
  },

  ACCOUNTANT: {
    ROOT: '/accountant',
    DASHBOARD: '/accountant/dashboard',
    CHART_OF_ACCOUNTS: '/accountant/accounts',
    JOURNAL_ENTRIES: '/accountant/journals',
    EXPENSES: '/accountant/expenses',
    PAYMENTS: '/accountant/payments',
    PAYROLL: '/accountant/payroll',
    REPORTS: '/accountant/reports',
  },

  INVENTORY_MANAGER: {
    ROOT: '/inventory',
    DASHBOARD: '/inventory/dashboard',
    PRODUCTS: '/inventory/products',
    STOCK: '/inventory/stock',
    TRANSFERS: '/inventory/transfers',
    PURCHASES: '/inventory/purchases',
    SUPPLIERS: '/inventory/suppliers',
    ALERTS: '/inventory/alerts',
  },

  SALES_PERSON: {
    ROOT: '/sales',
    DASHBOARD: '/sales/dashboard',
    WHOLESALE: '/sales/wholesale',
    QUOTATIONS: '/sales/quotations',
    CUSTOMERS: '/sales/customers',
    MY_SALES: '/sales/history',
    WHATSAPP: '/sales/whatsapp',
  },
} as const;

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case ROLES.SUPER_ADMIN:
      return ROUTES.SUPER_ADMIN.DASHBOARD;
    case ROLES.MANAGER:
      return ROUTES.MANAGER.DASHBOARD;
    case ROLES.CASHIER:
      return ROUTES.CASHIER.POS;
    case ROLES.ACCOUNTANT:
      return ROUTES.ACCOUNTANT.DASHBOARD;
    case ROLES.INVENTORY_MANAGER:
      return ROUTES.INVENTORY_MANAGER.DASHBOARD;
    case ROLES.SALES_PERSON:
      return ROUTES.SALES_PERSON.DASHBOARD;
  }
}
