"use client";

import { type Locale, cn } from "@iona/utils";

export interface LanguageToggleProps {
  locale: Locale;
  onChange: (next: Locale) => void;
  className?: string;
  size?: "sm" | "default";
}

export function LanguageToggle({
  locale,
  onChange,
  className,
  size = "sm",
}: LanguageToggleProps) {
  const pad = size === "sm" ? "h-7 min-w-[34px] px-2 text-xs" : "h-8 min-w-[38px] px-2.5 text-xs";
  const isBn = locale === "bn";

  return (
    <div
      role="group"
      aria-label="Language selection"
      className={cn(
        "relative inline-grid grid-cols-2 items-center rounded-lg border border-[#E7E0D6] bg-[#F4EFE8] p-0.5 select-none",
        className,
      )}
    >
      {/* Fluid sliding active pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-white shadow-[0_1px_3px_rgba(31,26,23,0.1)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{
          transform: isBn ? "translateX(100%)" : "translateX(0%)",
        }}
      />

      <button
        type="button"
        onClick={() => onChange("en")}
        aria-pressed={!isBn}
        className={cn(
          "relative z-10 inline-flex cursor-pointer items-center justify-center rounded-md font-medium tracking-wide transition-colors duration-200",
          pad,
          !isBn ? "text-[#5B2333]" : "text-[#6F655E] hover:text-[#1F1A17]",
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange("bn")}
        aria-pressed={isBn}
        className={cn(
          "relative z-10 inline-flex cursor-pointer items-center justify-center rounded-md font-medium tracking-wide transition-colors duration-200",
          pad,
          isBn ? "text-[#5B2333]" : "text-[#6F655E] hover:text-[#1F1A17]",
        )}
      >
        BN
      </button>
    </div>
  );
}
