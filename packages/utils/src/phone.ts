import { toEnglishDigits } from "./i18n";

const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

/**
 * Normalize Bangladeshi mobile numbers (accepts Bengali digits, +880, 880, spaces, dashes)
 * into standard 11-digit local format `01XXXXXXXXX`.
 */
export function normalizeBdPhone(input: string): string {
  const digits = toEnglishDigits(input).replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length === 13) {
    return digits.slice(2);
  }
  if (digits.startsWith("00880") && digits.length === 15) {
    return digits.slice(4);
  }
  if (digits.length === 10 && digits.startsWith("1")) {
    return `0${digits}`;
  }
  return digits;
}

export function isValidBdPhone(input: string): boolean {
  return BD_PHONE_REGEX.test(normalizeBdPhone(input));
}

export function formatBdPhone(input: string): string {
  const norm = normalizeBdPhone(input);
  if (!BD_PHONE_REGEX.test(norm)) return input;
  return `${norm.slice(0, 5)}-${norm.slice(5)}`;
}

/**
 * Mask a phone number for public tracking / privacy screens.
 * Example: maskPhone("01712345678") -> "017****5678"
 */
export function maskPhone(input: string | null | undefined): string {
  if (!input) return "";
  const norm = normalizeBdPhone(input);
  if (norm.length < 7) return norm;
  return `${norm.slice(0, 3)}****${norm.slice(-4)}`;
}

export function toTelHref(input: string): string {
  const norm = normalizeBdPhone(input);
  if (BD_PHONE_REGEX.test(norm)) {
    return `tel:+88${norm}`;
  }
  return `tel:${input.replace(/[^\d+]/g, "")}`;
}
