// Role definitions for the Shoes Business Management System (Manager and Cashier only).
export const ROLES = {
  MANAGER: 'manager',
  CASHIER: 'cashier',
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];
