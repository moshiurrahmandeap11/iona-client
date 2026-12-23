"use client";

import type { ProductImageResponse } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { cn } from "@iona/utils";
import { ShoppingBag } from "lucide-react";
import { useState } from "react";

export function ProductGallery({
  images,
  title,
}: {
  images: ProductImageResponse[];
  title: string;
}) {
  const { locale } = useLocale();
  const sorted = [...images].sort((a, b) => a.position - b.position);
  const [activeIndex, setActiveIndex] = useState(0);

  const activeImg = sorted[activeIndex] ?? sorted[0];
  const mainUrl =
    activeImg?.media?.variants?.large || activeImg?.media?.secure_url || null;

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#E7E0D6] bg-[#F4EFE8]">
        {mainUrl ? (
          <img
            src={mainUrl}
            alt={activeImg?.alt_text || title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#A79B90]">
            <ShoppingBag className="size-12 stroke-[1.2]" />
            <span className="text-xs">
              {locale === "bn" ? "পণ্যের ছবি শীঘ্রই যুক্ত হবে" : "Product photo coming soon"}
            </span>
          </div>
        )}
      </div>

      {sorted.length > 1 ? (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {sorted.map((img, idx) => {
            const thumb = img.media?.variants?.thumb || img.media?.secure_url;
            if (!thumb) return null;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-[#F4EFE8] transition-colors",
                  idx === activeIndex
                    ? "border-[#5B2333]"
                    : "border-[#E7E0D6] opacity-75 hover:opacity-100",
                )}
              >
                <img
                  src={thumb}
                  alt={img.alt_text || `${title} ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
