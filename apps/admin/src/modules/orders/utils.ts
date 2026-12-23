import type { OrderStatus } from "@iona/api-client";
import { type Locale, pickLang } from "@iona/utils";

/**
 * Mirrors server-iona/app/modules/orders/state_machine.py exactly.
 */
export const ALLOWED_ORDER_TRANSITIONS: Record<string, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered", "partial_delivered", "returned", "on_hold"],
  on_hold: ["shipped", "returned"],
  delivered: [],
  partial_delivered: [],
  returned: [],
  cancelled: [],
};

export const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "on_hold",
  "delivered",
  "partial_delivered",
  "returned",
  "cancelled",
];

export const ORDER_SOURCES = [
  { value: "web", en: "Website", bn: "ওয়েবসাইট" },
  { value: "phone", en: "Phone", bn: "ফোন" },
  { value: "facebook", en: "Facebook", bn: "ফেসবুক" },
  { value: "admin", en: "Admin", bn: "অ্যাডমিন" },
] as const;

export const PAYMENT_STATUS_OPTIONS = [
  { value: "pending", en: "Pending", bn: "পেমেন্ট বাকি" },
  { value: "pending_verification", en: "Awaiting Verification", bn: "যাচাইয়ের অপেক্ষায়" },
  { value: "partial", en: "Partial", bn: "আংশিক পরিশোধিত" },
  { value: "paid", en: "Paid", bn: "পরিশোধিত" },
  { value: "rejected", en: "Rejected", bn: "প্রত্যাখ্যাত" },
  { value: "refunded", en: "Refunded", bn: "রিফান্ডেড" },
] as const;

export function getSourceLabel(source: string, locale: Locale): string {
  const found = ORDER_SOURCES.find((s) => s.value === source.toLowerCase());
  return found ? pickLang(found.en, found.bn, locale) : source;
}

export function getPaymentMethodLabel(method: string, locale: Locale): string {
  switch (method) {
    case "cod_with_advance":
      return pickLang("COD (bKash Advance)", "সিওডি (বিকাশ অগ্রিম)", locale);
    case "bkash_full":
      return pickLang("Full bKash", "সম্পূর্ণ বিকাশ", locale);
    case "cod_no_advance":
      return pickLang("COD (No Advance)", "সিওডি (অগ্রিম ছাড়া)", locale);
    default:
      return method;
  }
}

export function getAddressLine(addr: Record<string, unknown> | undefined): string {
  if (!addr) return "—";
  const parts = [
    addr.address_line,
    addr.landmark,
    addr.area,
    addr.district,
    addr.division,
  ]
    .filter((p): p is string => typeof p === "string" && p.trim().length > 0);
  return parts.length > 0 ? parts.join(", ") : "—";
}
