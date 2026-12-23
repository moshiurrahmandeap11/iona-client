import {
  DEFAULT_LOCALE,
  type Locale,
  calculateDiscountPercent,
  cn,
  formatMoney,
  toBengaliDigits,
} from "@iona/utils";

export interface PriceDisplayProps {
  pricePoisha: number;
  compareAtPoisha?: number | null;
  locale?: Locale;
  size?: "sm" | "default" | "lg";
  showDiscountBadge?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: {
    price: "text-sm font-semibold",
    compare: "text-xs",
    badge: "text-[11px] px-1.5 py-0.5",
  },
  default: {
    price: "text-base font-semibold",
    compare: "text-xs",
    badge: "text-[11px] px-1.5 py-0.5",
  },
  lg: {
    price: "text-2xl font-semibold",
    compare: "text-sm",
    badge: "text-xs px-2 py-0.5",
  },
} as const;

export function PriceDisplay({
  pricePoisha,
  compareAtPoisha,
  locale = DEFAULT_LOCALE,
  size = "default",
  showDiscountBadge = true,
  className,
}: PriceDisplayProps) {
  const discountPercent = calculateDiscountPercent(pricePoisha, compareAtPoisha);
  const styles = SIZE_CLASSES[size];

  return (
    <div className={cn("inline-flex flex-wrap items-baseline gap-2", className)}>
      <span className={cn("tabular-nums text-[#1F1A17]", styles.price)}>
        {formatMoney(pricePoisha, { locale })}
      </span>
      {discountPercent > 0 && compareAtPoisha ? (
        <>
          <span
            className={cn(
              "tabular-nums text-[#8E847C] line-through",
              styles.compare,
            )}
          >
            {formatMoney(compareAtPoisha, { locale })}
          </span>
          {showDiscountBadge ? (
            <span
              className={cn(
                "inline-flex items-center rounded bg-[#F5ECEF] font-medium text-[#5B2333] tabular-nums",
                styles.badge,
              )}
            >
              {locale === "bn"
                ? `${toBengaliDigits(discountPercent)}% ছাড়`
                : `-${discountPercent}%`}
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
