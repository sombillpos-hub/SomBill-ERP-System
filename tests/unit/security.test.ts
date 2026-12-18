import { beforeEach, describe, expect, it } from 'vitest';
import { ROLES } from '@shared/constants/roles';
import { PERMISSIONS, roleHasPermission } from '@shared/constants/permissions';
import { redactSensitiveData } from '../../api/_lib/audit';
import { generateNumericOtp, hashOtp, verifyOtpHash } from '../../api/_lib/otp';
import { checkRateLimit, resetRateLimitStore } from '../../api/_lib/security';
import { normalizeWhatsAppPhone } from '../../api/_lib/whatsapp';
import { formatPhoneE164, sanitizePlainText, validatePhoneNumber } from '@/lib/security';
import { strongPasswordSchema } from '@/utils/validators';

describe('security controls', () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it('enforces strict 6-role Multi-Tenant ERP RBAC boundaries', () => {
    expect(roleHasPermission(ROLES.SUPER_ADMIN, PERMISSIONS.MANAGE_TENANTS)).toBe(true);
    expect(roleHasPermission(ROLES.MANAGER, PERMISSIONS.MANAGE_TENANTS)).toBe(false);
    expect(roleHasPermission(ROLES.MANAGER, PERMISSIONS.VIEW_FINANCIAL_REPORTS)).toBe(true);
    expect(roleHasPermission(ROLES.MANAGER, PERMISSIONS.MANAGE_EMPLOYEES)).toBe(true);
    expect(roleHasPermission(ROLES.MANAGER, PERMISSIONS.MANAGE_PURCHASES)).toBe(true);

    // Accountant can manage accounting & reports, but not inventory or tenants
    expect(roleHasPermission(ROLES.ACCOUNTANT, PERMISSIONS.MANAGE_ACCOUNTING)).toBe(true);
    expect(roleHasPermission(ROLES.ACCOUNTANT, PERMISSIONS.VIEW_FINANCIAL_REPORTS)).toBe(true);
    expect(roleHasPermission(ROLES.ACCOUNTANT, PERMISSIONS.MANAGE_INVENTORY)).toBe(false);

    // Inventory Manager can manage stock & transfers, but not financial reports
    expect(roleHasPermission(ROLES.INVENTORY_MANAGER, PERMISSIONS.MANAGE_STOCK_TRANSFERS)).toBe(true);
    expect(roleHasPermission(ROLES.INVENTORY_MANAGER, PERMISSIONS.VIEW_FINANCIAL_REPORTS)).toBe(false);

    // Sales Person can manage quotations & wholesale, but not accounting or HR
    expect(roleHasPermission(ROLES.SALES_PERSON, PERMISSIONS.MANAGE_QUOTATIONS)).toBe(true);
    expect(roleHasPermission(ROLES.SALES_PERSON, PERMISSIONS.MANAGE_ACCOUNTING)).toBe(false);

    // Cashiers must be denied restricted management & financial permissions
    expect(roleHasPermission(ROLES.CASHIER, PERMISSIONS.VIEW_FINANCIAL_REPORTS)).toBe(false);
    expect(roleHasPermission(ROLES.CASHIER, PERMISSIONS.MANAGE_EMPLOYEES)).toBe(false);
    expect(roleHasPermission(ROLES.CASHIER, PERMISSIONS.MANAGE_PURCHASES)).toBe(false);
    expect(roleHasPermission(ROLES.CASHIER, PERMISSIONS.MANAGE_EXPENSES)).toBe(false);
    expect(roleHasPermission(ROLES.CASHIER, PERMISSIONS.APPROVE_RETURNS)).toBe(false);

    // Cashiers are allowed operational POS permissions
    expect(roleHasPermission(ROLES.CASHIER, PERMISSIONS.USE_POS)).toBe(true);
    expect(roleHasPermission(ROLES.CASHIER, PERMISSIONS.VIEW_PRODUCTS)).toBe(true);
    expect(roleHasPermission(ROLES.CASHIER, PERMISSIONS.VIEW_OWN_SALES)).toBe(true);
  });

  it('redacts sensitive fields recursively before writing audit logs', () => {
    const input = {
      email: 'manager@example.com',
      password: 'SuperSecretPassword1',
      nested: {
        service_role_key: 'eyJhbGciOi...',
        authorization: 'Bearer abc',
        safeField: 'Shoes',
      },
    };

    const redacted = redactSensitiveData(input) as Record<string, unknown>;
    expect(redacted.email).toBe('manager@example.com');
    expect(redacted.password).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).service_role_key).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).authorization).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).safeField).toBe('Shoes');
  });

  it('enforces sliding-window rate limits per route key', () => {
    const key = '127.0.0.1:/api/sales';
    const config = { maxRequests: 2, windowMs: 10_000 };

    expect(checkRateLimit(key, config, 1000).allowed).toBe(true);
    expect(checkRateLimit(key, config, 2000).allowed).toBe(true);
    expect(checkRateLimit(key, config, 3000).allowed).toBe(false);

    // After window elapses, requests are allowed again
    expect(checkRateLimit(key, config, 12_000).allowed).toBe(true);
  });

  it('enforces strong password requirements', () => {
    expect(strongPasswordSchema.safeParse('weak').success).toBe(false);
    expect(strongPasswordSchema.safeParse('alllowercase1').success).toBe(false);
    expect(strongPasswordSchema.safeParse('NoNumbersHere').success).toBe(false);
    expect(strongPasswordSchema.safeParse('StrongPass1').success).toBe(true);
  });

  it('generates and verifies 6-digit OTP hashes securely', () => {
    const code = generateNumericOtp();
    expect(code).toMatch(/^\d{6}$/);

    const hash = hashOtp(code, 'Manager@Example.com');
    expect(verifyOtpHash(code, 'manager@example.com', hash)).toBe(true);
    expect(verifyOtpHash('000000', 'manager@example.com', hash)).toBe(false);
    expect(verifyOtpHash(code, 'other@example.com', hash)).toBe(false);
  });

  it('normalizes WhatsApp phone numbers to digits only', () => {
    expect(normalizeWhatsAppPhone('+252 61 500-1234')).toBe('252615001234');
  });

  it('sanitizes XSS payloads and validates Somali phone numbers', () => {
    expect(sanitizePlainText('<script>alert(1)</script>Hello <b>Shoes</b>')).toBe('Hello Shoes');
    expect(validatePhoneNumber('+252615001234', 'SO')).toBe(true);
    expect(formatPhoneE164('0615001234', 'SO')).toBe('+252615001234');
    expect(validatePhoneNumber('123', 'SO')).toBe(false);
  });
});
