import { DEFAULT_LOCALE, type Locale, toBengaliDigits } from "./i18n";

export const DHAKA_TIME_ZONE = "Asia/Dhaka";

function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
  value: string | number | Date | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = toDate(value);
  if (!date) return "";
  const formatted = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    timeZone: DHAKA_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
  return locale === "bn" ? toBengaliDigits(formatted) : formatted;
}

export function formatDateTime(
  value: string | number | Date | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const date = toDate(value);
  if (!date) return "";
  const formatted = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    timeZone: DHAKA_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return locale === "bn" ? toBengaliDigits(formatted) : formatted;
}

export function formatTime(
  value: string | number | Date | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const date = toDate(value);
  if (!date) return "";
  const formatted = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    timeZone: DHAKA_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return locale === "bn" ? toBengaliDigits(formatted) : formatted;
}

export function formatRelativeTime(
  value: string | number | Date | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const date = toDate(value);
  if (!date) return "";
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);
  const rtf = new Intl.RelativeTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
    numeric: "auto",
  });

  if (abs < 60) return locale === "bn" ? "এইমাত্র" : "just now";
  if (abs < 3600) {
    const mins = Math.round(diffSeconds / 60);
    const out = rtf.format(mins, "minute");
    return locale === "bn" ? toBengaliDigits(out) : out;
  }
  if (abs < 86400) {
    const hours = Math.round(diffSeconds / 3600);
    const out = rtf.format(hours, "hour");
    return locale === "bn" ? toBengaliDigits(out) : out;
  }
  if (abs < 86400 * 30) {
    const days = Math.round(diffSeconds / 86400);
    const out = rtf.format(days, "day");
    return locale === "bn" ? toBengaliDigits(out) : out;
  }
  return formatDate(date, locale);
}
