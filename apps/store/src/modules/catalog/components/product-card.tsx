"use client";

import type { ProductListItem } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { PriceDisplay } from "@iona/ui";
import { calculateDiscountPercent, formatCount, pickLang, toBengaliDigits } from "@iona/utils";
import { ShoppingBag, Star } from "lucide-react";
import Link from "next/link";

export function ProductCard({ product }: { product: ProductListItem }) {
  const { locale } = useLocale();
  const title = pickLang(product.name, product.name_bn, locale);
  const categoryName = product.category
    ? pickLang(product.category.name, product.category.name_bn, locale)
    : null;
  const imgUrl =
    product.primary_image?.variants?.medium || product.primary_image?.secure_url || null;
  const discount = calculateDiscountPercent(product.base_price, product.compare_at_price);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E7E0D6] bg-white transition-all duration-300 hover:border-[#D6CCB9] hover:shadow-[0_8px_24px_rgba(31,26,23,0.06)]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F4EFE8]">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={product.primary_image?.alt_text || title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#A79B90]">
            <ShoppingBag className="size-8 stroke-[1.3]" />
            <span className="text-[11px]">{locale === "bn" ? "ছবি শীঘ্রই আসছে" : "Image coming soon"}</span>
          </div>
        )}

        {/* Top-left subtle discount or stock badge */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {discount > 0 ? (
            <span className="rounded bg-[#5B2333] px-2 py-0.5 text-[11px] font-medium text-white tabular-nums">
              {locale === "bn" ? `${toBengaliDigits(discount)}% ছাড়` : `-${discount}%`}
            </span>
          ) : null}
          {!product.in_stock ? (
            <span className="rounded bg-[#1F1A17]/80 px-2 py-0.5 text-[11px] font-medium text-white">
              {locale === "bn" ? "স্টক শেষ" : "Sold out"}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5 sm:p-4">
        {categoryName ? (
          <p className="text-[11px] font-medium text-[#8E847C]">{categoryName}</p>
        ) : null}
        <h3 className="line-clamp-2 font-serif text-[15px] font-medium leading-snug text-[#1F1A17] transition-colors group-hover:text-[#5B2333] sm:text-base">
          {title}
        </h3>

        <div className="mt-auto pt-2 flex flex-col gap-1.5">
          <PriceDisplay
            pricePoisha={product.base_price}
            compareAtPoisha={product.compare_at_price}
            locale={locale}
            size="sm"
            showDiscountBadge={false}
          />
          {product.rating_count > 0 ? (
            <div className="flex items-center gap-1 text-xs text-[#6F655E]">
              <Star className="size-3.5 fill-[#B68D40] text-[#B68D40]" />
              <span className="font-medium tabular-nums text-[#4A413B]">
                {locale === "bn"
                  ? toBengaliDigits(product.rating_avg.toFixed(1))
                  : product.rating_avg.toFixed(1)}
              </span>
              <span className="tabular-nums text-[#8E847C]">
                ({formatCount(product.rating_count, locale)})
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
