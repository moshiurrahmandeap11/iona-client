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
  const pad = size === "sm" ? "h-7 px-2 text-xs" : "h-8 px-2.5 text-xs";

  return (
    <div
      role="group"
      aria-label="Language selection"
      className={cn(
        "inline-flex items-center rounded-lg border border-[#E7E0D6] bg-[#F4EFE8] p-0.5",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange("en")}
        aria-pressed={locale === "en"}
        className={cn(
          "inline-flex items-center justify-center rounded-md font-medium transition-[background-color,color,box-shadow] duration-150 cursor-pointer",
          pad,
          locale === "en"
            ? "bg-white text-[#1F1A17] shadow-[0_1px_2px_rgba(31,26,23,0.08)]"
            : "text-[#6F655E] hover:text-[#1F1A17]",
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange("bn")}
        aria-pressed={locale === "bn"}
        className={cn(
          "inline-flex items-center justify-center rounded-md font-medium transition-[background-color,color,box-shadow] duration-150 cursor-pointer",
          pad,
          locale === "bn"
            ? "bg-white text-[#1F1A17] shadow-[0_1px_2px_rgba(31,26,23,0.08)]"
            : "text-[#6F655E] hover:text-[#1F1A17]",
        )}
      >
        বাংলা
      </button>
    </div>
  );
}
