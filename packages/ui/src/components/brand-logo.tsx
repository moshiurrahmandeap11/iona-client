import { DEFAULT_LOCALE, type Locale, cn } from "@iona/utils";
import type { CSSProperties } from "react";

export const BANGLE_DOCK_ATTR = "data-iona-bangle-dock";
export const BANGLE_STANDING_SRC = "/images/bangle-standing.png";
export const BANGLE_FLAT_SRC = "/images/bangle-flat.png";

export function BanglePairLayers({
  flatClassName,
  standingClassName,
  flatStyle,
  standingStyle,
}: {
  flatClassName?: string;
  standingClassName?: string;
  flatStyle?: CSSProperties;
  standingStyle?: CSSProperties;
}) {
  return (
    <>
      <img
        src={BANGLE_FLAT_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={cn(
          "pointer-events-none absolute bottom-[3%] left-[5%] z-10 w-[90%] select-none object-contain",
          flatClassName,
        )}
        style={flatStyle}
      />
      <img
        src={BANGLE_STANDING_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={cn(
          "pointer-events-none absolute left-[31%] top-[5%] z-20 h-[70%] w-auto select-none object-contain",
          standingClassName,
        )}
        style={standingStyle}
      />
    </>
  );
}

export interface BrandLogoProps {
  locale?: Locale;
  showSublabel?: boolean;
  size?: "sm" | "default" | "lg";
  markVisible?: boolean;
  isDockTarget?: boolean;
  emblemId?: string;
  className?: string;
}

const SIZES = {
  sm: { emblem: "size-8", wordmark: "text-lg", sub: "text-[10px]" },
  default: { emblem: "size-9 sm:size-10", wordmark: "text-xl", sub: "text-[11px]" },
  lg: { emblem: "size-11", wordmark: "text-2xl", sub: "text-xs" },
} as const;

/**
 * Shared Iona (আয়না) brand logo: stacked gold & white-stone filigree bangles
 * paired with the typographic wordmark.
 */
export function BrandLogo({
  locale = DEFAULT_LOCALE,
  showSublabel = false,
  size = "default",
  markVisible = true,
  isDockTarget = false,
  emblemId,
  className,
}: BrandLogoProps) {
  const dim = SIZES[size];

  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <span
        id={emblemId}
        {...(isDockTarget ? { [BANGLE_DOCK_ATTR]: "true" } : {})}
        aria-hidden="true"
        className={cn(
          "relative inline-block shrink-0 transition-opacity duration-300",
          dim.emblem,
          markVisible ? "opacity-100" : "opacity-0",
        )}
      >
        <BanglePairLayers />
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif font-semibold tracking-tight text-[#1F1A17]",
            dim.wordmark,
          )}
        >
          {locale === "bn" ? "আয়না" : "IONA"}
        </span>
        {showSublabel ? (
          <span className={cn("mt-0.5 text-[#6F655E]", dim.sub)}>
            {locale === "bn" ? "বোরকা, চুড়ি ও ক্রাফট" : "Borka, bangles & craft"}
          </span>
        ) : null}
      </span>
    </span>
  );
}
