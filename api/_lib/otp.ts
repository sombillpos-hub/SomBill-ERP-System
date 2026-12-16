// Cryptographically secure 6-digit OTP generator, SHA-256 hasher, and constant-time verifier.
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';

export const OTP_LENGTH = 6;
export const OTP_TTL_MINUTES = 10;

export function generateNumericOtp(length = OTP_LENGTH): string {
  const max = 10 ** length;
  const code = randomInt(0, max);
  return String(code).padStart(length, '0');
}

export function hashOtp(code: string, email: string): string {
  const normalized = `${email.trim().toLowerCase()}:${code.trim()}`;
  return createHash('sha256').update(normalized).digest('hex');
}

export function verifyOtpHash(code: string, email: string, expectedHash: string): boolean {
  const computed = Buffer.from(hashOtp(code, email), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (computed.length !== expected.length) return false;
  return timingSafeEqual(computed, expected);
}

export function getOtpExpiryDate(ttlMinutes = OTP_TTL_MINUTES): Date {
  return new Date(Date.now() + ttlMinutes * 60 * 1000);
}
