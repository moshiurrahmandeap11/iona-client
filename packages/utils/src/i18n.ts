export type Locale = "bn" | "en";

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "iona_locale";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const;

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function toEnglishDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => {
    const idx = BN_DIGITS.indexOf(d as (typeof BN_DIGITS)[number]);
    return idx === -1 ? d : String(idx);
  });
}

export function localizeDigits(input: string | number, locale: Locale = DEFAULT_LOCALE): string {
  const str = String(input);
  return locale === "bn" ? toBengaliDigits(str) : toEnglishDigits(str);
}

/**
 * Pick localized text with graceful fallback when one translation is missing.
 */
export function pickLang(
  en: string | null | undefined,
  bn: string | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (locale === "bn") {
    const bnVal = bn?.trim();
    if (bnVal) return bnVal;
    return en?.trim() ?? "";
  }
  const enVal = en?.trim();
  if (enVal) return enVal;
  return bn?.trim() ?? "";
}

export function formatCount(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
  options?: { maximumFractionDigits?: number },
): string {
  const formatted = new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US", {
    maximumFractionDigits: options?.maximumFractionDigits ?? 0,
  }).format(value);
  return locale === "bn" ? toBengaliDigits(formatted) : toEnglishDigits(formatted);
}

export function getStoredLocale(fallback: Locale = DEFAULT_LOCALE): Locale {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (raw === "bn" || raw === "en") return raw;
  } catch {
    // ignore storage errors (e.g. private browsing)
  }
  return fallback;
}

export function setStoredLocale(locale: Locale): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}
