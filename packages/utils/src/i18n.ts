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

const TRACKING_ORDER_EN: Record<string, string> = {
  pending: "Order received and awaiting verification.",
  confirmed: "Your order has been confirmed.",
  processing: "Your order is being packed and prepared.",
  shipped: "Your parcel has been handed over to the courier.",
  on_hold: "Delivery is temporarily on hold.",
  delivered: "Order has been delivered successfully.",
  partial_delivered: "Order has been partially delivered.",
  returned: "Order has been returned.",
  cancelled: "Order has been cancelled.",
};

const TRACKING_SHIPMENT_EN: Record<string, string> = {
  ready: "Ready for shipment.",
  in_transit: "In transit with courier.",
  on_hold: "Shipment is on hold with courier.",
  delivered: "Delivered by courier.",
  partial_delivered: "Partially delivered by courier.",
  returned: "Returned from courier.",
};

export function getTrackingMessage(
  event: { source?: string; status: string; message_bn?: string | null },
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (locale === "bn") {
    return event.message_bn?.trim() || event.status;
  }
  const map = event.source === "shipment" ? TRACKING_SHIPMENT_EN : TRACKING_ORDER_EN;
  return map[event.status] ?? event.message_bn?.trim() ?? event.status;
}

export function formatPaymentMethod(method: string, locale: Locale = DEFAULT_LOCALE): string {
  const normalized = method.toLowerCase();
  if (normalized === "cod_with_advance") {
    return locale === "bn" ? "ক্যাশ অন ডেলিভারি (ডেলিভারি চার্জ অগ্রিম)" : "Cash on Delivery (Advance Delivery)";
  }
  if (normalized === "cod_no_advance") {
    return locale === "bn" ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery";
  }
  if (normalized === "bkash_full") {
    return locale === "bn" ? "বিকাশ (সম্পূর্ণ অগ্রিম)" : "bKash (Full Advance)";
  }
  return method;
}
