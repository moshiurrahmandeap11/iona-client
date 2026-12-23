"use client";

import { DEFAULT_LOCALE, type Locale, cn, formatCount } from "@iona/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (nextPage: number) => void;
  locale?: Locale;
  className?: string;
}

function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  if (current > 3) pages.push("ellipsis");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
  locale = DEFAULT_LOCALE,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(page, totalPages);

  return (
    <nav
      aria-label={locale === "bn" ? "পেজ নেভিগেশন" : "Pagination"}
      className={cn("flex flex-wrap items-center justify-between gap-3", className)}
    >
      <div className="text-xs text-[#6F655E] tabular-nums">
        {totalItems !== undefined
          ? locale === "bn"
            ? `মোট ${formatCount(totalItems, locale)} টি`
            : `${formatCount(totalItems, locale)} total`
          : locale === "bn"
            ? `পৃষ্ঠা ${formatCount(page, locale)} / ${formatCount(totalPages, locale)}`
            : `Page ${formatCount(page, locale)} of ${formatCount(totalPages, locale)}`}
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="secondary"
          size="icon-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label={locale === "bn" ? "আগের পৃষ্ঠা" : "Previous page"}
        >
          <ChevronLeft size={16} strokeWidth={1.5} />
        </Button>

        {pages.map((entry, idx) =>
          entry === "ellipsis" ? (
            <span key={`el-${idx}`} className="px-1.5 text-xs text-[#8E847C]">
              …
            </span>
          ) : (
            <Button
              key={entry}
              variant={entry === page ? "default" : "ghost"}
              size="icon-sm"
              className="tabular-nums"
              onClick={() => onPageChange(entry)}
              aria-current={entry === page ? "page" : undefined}
            >
              {formatCount(entry, locale)}
            </Button>
          ),
        )}

        <Button
          variant="secondary"
          size="icon-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label={locale === "bn" ? "পরের পৃষ্ঠা" : "Next page"}
        >
          <ChevronRight size={16} strokeWidth={1.5} />
        </Button>
      </div>
    </nav>
  );
}
