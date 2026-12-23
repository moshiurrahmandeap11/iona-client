import { DEFAULT_LOCALE, type Locale, cn } from "@iona/utils";

export interface BrandLogoProps {
  locale?: Locale;
  showSublabel?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
}

const SIZES = {
  sm: { emblem: 24, wordmark: "text-lg", sub: "text-[10px]" },
  default: { emblem: 28, wordmark: "text-xl", sub: "text-[11px]" },
  lg: { emblem: 36, wordmark: "text-2xl", sub: "text-xs" },
} as const;

/**
 * Iona (আয়না) typographic wordmark paired with a quiet geometric mirror-arch
 * hairline emblem in deep plum (#5B2333) and muted brass (#B68D40).
 */
export function BrandLogo({
  locale = DEFAULT_LOCALE,
  showSublabel = false,
  size = "default",
  className,
}: BrandLogoProps) {
  const dim = SIZES[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={dim.emblem}
        height={dim.emblem}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="8"
          fill="#FAF8F5"
          stroke="#E7E0D6"
          strokeWidth="1"
        />
        <path
          d="M16 6.5L23.5 16L16 25.5L8.5 16L16 6.5Z"
          stroke="#5B2333"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="16" r="2.2" fill="#B68D40" />
      </svg>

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
