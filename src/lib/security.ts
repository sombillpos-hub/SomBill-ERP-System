// Frontend XSS sanitization (DOMPurify) and international/Somali phone validation (libphonenumber-js).
import DOMPurify from 'dompurify';
import {
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';

export function sanitizeHtml(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    USE_PROFILES: { html: true },
  });
}

export function sanitizePlainText(input: string): string {
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
}

export function validatePhoneNumber(
  rawPhone: string,
  defaultCountry: CountryCode = 'SO'
): boolean {
  if (!rawPhone.trim()) return false;
  return isValidPhoneNumber(rawPhone, defaultCountry);
}

export function formatPhoneE164(
  rawPhone: string,
  defaultCountry: CountryCode = 'SO'
): string | null {
  const parsed = parsePhoneNumberFromString(rawPhone, defaultCountry);
  if (!parsed || !parsed.isValid()) return null;
  return parsed.number;
}
