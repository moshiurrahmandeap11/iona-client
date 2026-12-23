import { DEFAULT_LOCALE, type Locale } from "@iona/utils";
import { Badge, type BadgeProps } from "./badge";

export type StatusDomain = "order" | "payment" | "shipment" | "review" | "support" | "user" | "product";

interface StatusConfig {
  bn: string;
  en: string;
  variant: NonNullable<BadgeProps["variant"]>;
  dot: string;
}

const ORDER_STATUSES: Record<string, StatusConfig> = {
  pending: { bn: "অপেক্ষমাণ", en: "Pending", variant: "warning", dot: "bg-[#B87D24]" },
  confirmed: { bn: "নিশ্চিত", en: "Confirmed", variant: "info", dot: "bg-[#2C5470]" },
  processing: { bn: "প্রস্তুত হচ্ছে", en: "Processing", variant: "info", dot: "bg-[#2C5470]" },
  shipped: { bn: "পাঠানো হয়েছে", en: "Shipped", variant: "brand", dot: "bg-[#5B2333]" },
  on_hold: { bn: "স্থগিত", en: "On hold", variant: "warning", dot: "bg-[#B87D24]" },
  delivered: { bn: "পৌঁছে গেছে", en: "Delivered", variant: "success", dot: "bg-[#216E4E]" },
  partial_delivered: { bn: "আংশিক ডেলিভারি", en: "Partial delivery", variant: "accent", dot: "bg-[#B68D40]" },
  returned: { bn: "ফেরত এসেছে", en: "Returned", variant: "danger", dot: "bg-[#9F2A34]" },
  cancelled: { bn: "বাতিল", en: "Cancelled", variant: "danger", dot: "bg-[#9F2A34]" },
};

const PAYMENT_STATUSES: Record<string, StatusConfig> = {
  pending: { bn: "পেমেন্ট বাকি", en: "Pending", variant: "warning", dot: "bg-[#B87D24]" },
  unpaid: { bn: "অপরিশোধিত", en: "Unpaid", variant: "warning", dot: "bg-[#B87D24]" },
  pending_verification: { bn: "যাচাইয়ের অপেক্ষায়", en: "Awaiting verify", variant: "warning", dot: "bg-[#B87D24]" },
  awaiting_verification: { bn: "যাচাইয়ের অপেক্ষায়", en: "Awaiting verify", variant: "warning", dot: "bg-[#B87D24]" },
  submitted: { bn: "জমা দেওয়া হয়েছে", en: "Submitted", variant: "info", dot: "bg-[#2C5470]" },
  partial: { bn: "আংশিক পরিশোধিত", en: "Partial", variant: "accent", dot: "bg-[#B68D40]" },
  verified: { bn: "যাচাইকৃত", en: "Verified", variant: "success", dot: "bg-[#216E4E]" },
  paid: { bn: "পরিশোধিত", en: "Paid", variant: "success", dot: "bg-[#216E4E]" },
  completed: { bn: "সম্পন্ন", en: "Completed", variant: "success", dot: "bg-[#216E4E]" },
  rejected: { bn: "প্রত্যাখ্যাত", en: "Rejected", variant: "danger", dot: "bg-[#9F2A34]" },
  failed: { bn: "ব্যর্থ", en: "Failed", variant: "danger", dot: "bg-[#9F2A34]" },
  refunded: { bn: "ফেরত দেওয়া হয়েছে", en: "Refunded", variant: "default", dot: "bg-[#6F655E]" },
  partially_refunded: { bn: "আংশিক রিফান্ড", en: "Partial refund", variant: "default", dot: "bg-[#6F655E]" },
  cancelled: { bn: "বাতিল", en: "Cancelled", variant: "danger", dot: "bg-[#9F2A34]" },
};

const SHIPMENT_STATUSES: Record<string, StatusConfig> = {
  ready: { bn: "পাঠানোর জন্য প্রস্তুত", en: "Ready", variant: "info", dot: "bg-[#2C5470]" },
  in_transit: { bn: "পথে আছে", en: "In transit", variant: "brand", dot: "bg-[#5B2333]" },
  on_hold: { bn: "হোল্ডে আছে", en: "On hold", variant: "warning", dot: "bg-[#B87D24]" },
  delivered: { bn: "ডেলিভারড", en: "Delivered", variant: "success", dot: "bg-[#216E4E]" },
  partial_delivered: { bn: "আংশিক ডেলিভারড", en: "Partial", variant: "accent", dot: "bg-[#B68D40]" },
  returned: { bn: "রিটার্ন", en: "Returned", variant: "danger", dot: "bg-[#9F2A34]" },
};

const REVIEW_STATUSES: Record<string, StatusConfig> = {
  pending: { bn: "যাচাইয়ের অপেক্ষায়", en: "Pending", variant: "warning", dot: "bg-[#B87D24]" },
  approved: { bn: "অনুমোদিত", en: "Approved", variant: "success", dot: "bg-[#216E4E]" },
  rejected: { bn: "বাতিল", en: "Rejected", variant: "danger", dot: "bg-[#9F2A34]" },
};

const SUPPORT_STATUSES: Record<string, StatusConfig> = {
  open: { bn: "খোলা", en: "Open", variant: "info", dot: "bg-[#2C5470]" },
  pending_admin: { bn: "উত্তরের অপেক্ষায়", en: "Needs reply", variant: "warning", dot: "bg-[#B87D24]" },
  waiting_customer: { bn: "গ্রাহকের অপেক্ষায়", en: "Waiting customer", variant: "accent", dot: "bg-[#B68D40]" },
  resolved: { bn: "সমাধান হয়েছে", en: "Resolved", variant: "success", dot: "bg-[#216E4E]" },
  closed: { bn: "বন্ধ", en: "Closed", variant: "default", dot: "bg-[#6F655E]" },
};

const USER_STATUSES: Record<string, StatusConfig> = {
  active: { bn: "সক্রিয়", en: "Active", variant: "success", dot: "bg-[#216E4E]" },
  suspended: { bn: "স্থগিত", en: "Suspended", variant: "warning", dot: "bg-[#B87D24]" },
  deleted: { bn: "মুছে ফেলা", en: "Deleted", variant: "danger", dot: "bg-[#9F2A34]" },
};

const PRODUCT_STATUSES: Record<string, StatusConfig> = {
  draft: { bn: "খসড়া", en: "Draft", variant: "default", dot: "bg-[#6F655E]" },
  active: { bn: "প্রকাশিত", en: "Active", variant: "success", dot: "bg-[#216E4E]" },
  archived: { bn: "আর্কাইভড", en: "Archived", variant: "warning", dot: "bg-[#B87D24]" },
};

const MAPS: Record<StatusDomain, Record<string, StatusConfig>> = {
  order: ORDER_STATUSES,
  payment: PAYMENT_STATUSES,
  shipment: SHIPMENT_STATUSES,
  review: REVIEW_STATUSES,
  support: SUPPORT_STATUSES,
  user: USER_STATUSES,
  product: PRODUCT_STATUSES,
};

export interface StatusBadgeProps extends Omit<BadgeProps, "variant"> {
  status: string;
  domain?: StatusDomain;
  locale?: Locale;
  showDot?: boolean;
}

export function getStatusLabel(
  status: string,
  domain: StatusDomain = "order",
  locale: Locale = DEFAULT_LOCALE,
): string {
  const key = status.toLowerCase();
  const cfg = MAPS[domain][key];
  if (!cfg) return status.replace(/_/g, " ");
  return locale === "bn" ? cfg.bn : cfg.en;
}

export function StatusBadge({
  status,
  domain = "order",
  locale = DEFAULT_LOCALE,
  showDot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const key = status.toLowerCase();
  const cfg = MAPS[domain][key];
  const label = cfg ? (locale === "bn" ? cfg.bn : cfg.en) : status.replace(/_/g, " ");
  const variant = cfg?.variant ?? "default";
  const dot = cfg?.dot ?? "bg-[#6F655E]";

  return (
    <Badge variant={variant} className={className} {...props}>
      {showDot ? <span className={`size-1.5 rounded-full ${dot}`} aria-hidden="true" /> : null}
      <span>{label}</span>
    </Badge>
  );
}
