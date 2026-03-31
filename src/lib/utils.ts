/**
 * Format a 10-digit US phone number as (XXX) XXX-XXXX.
 * If the phone already has formatting or is not 10 digits, return as-is.
 */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10) return phone;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/**
 * Format a count of professionals with correct pluralization.
 */
export function formatServiceCount(count: number): string {
  return count === 1 ? '1 pro' : `${count} pros`;
}
