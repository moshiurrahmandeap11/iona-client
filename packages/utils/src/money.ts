import { DEFAULT_LOCALE, type Locale, toBengaliDigits, toEnglishDigits } from "./i18n";

export interface FormatPriceOptions {
  locale?: Locale;
  showDecimals?: boolean;
  includeSymbol?: boolean;
}

/**
 * Format integer poisha (100 poisha = 1 BDT) into Bangladeshi Taka string.
 * Example: formatMoney(125000) -> "৳১,২৫০"
 */
export function formatMoney(poisha: number, options: FormatPriceOptions = {}): string {
  const { locale = DEFAULT_LOCALE, showDecimals = false, includeSymbol = true } = options;
  const safePoisha = Number.isFinite(poisha) ? poisha : 0;
  const isNegative = safePoisha < 0;
  const absTaka = Math.abs(safePoisha) / 100;
  const hasFraction = !Number.isInteger(absTaka);
  const fractionDigits = showDecimals || hasFraction ? 2 : 0;

  // Use en-IN grouping for Bangladeshi lakh/crore comma formatting (1,25,000)
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(absTaka);

  const digits = locale === "bn" ? toBengaliDigits(formatted) : formatted;
  const prefix = `${isNegative ? "-" : ""}${includeSymbol ? "৳" : ""}`;
  return `${prefix}${digits}`;
}

export function poishaToTaka(poisha: number): number {
  return poisha / 100;
}

export function takaToPoisha(taka: number): number {
  return Math.round(taka * 100);
}

/**
 * Parse user input in taka (supports Bengali or English digits, commas, ৳ symbol)
 * into integer poisha. Returns null if invalid.
 */
export function parseTakaToPoisha(input: string | number): number | null {
  if (typeof input === "number") {
    return Number.isFinite(input) && input >= 0 ? Math.round(input * 100) : null;
  }
  const normalized = toEnglishDigits(input)
    .replace(/[৳,\s]/g, "")
    .trim();
  if (!normalized) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}

export function calculateDiscountPercent(
  pricePoisha: number,
  compareAtPoisha: number | null | undefined,
): number {
  if (!compareAtPoisha || compareAtPoisha <= pricePoisha || compareAtPoisha <= 0) {
    return 0;
  }
  return Math.round(((compareAtPoisha - pricePoisha) / compareAtPoisha) * 100);
}
