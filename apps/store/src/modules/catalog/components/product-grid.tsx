"use client";

import type { ProductListItem } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { EmptyState, Skeleton } from "@iona/ui";
import { PackageSearch } from "lucide-react";
import type { ReactNode } from "react";
import { ProductCard } from "./product-card";

export function ProductGrid({
  products,
  isLoading,
  emptyTitle,
  emptyDescription,
  emptyAction,
  columnsClass = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
}: {
  products: ProductListItem[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  columnsClass?: string;
}) {
  const { locale } = useLocale();

  if (isLoading) {
    return (
      <div className={`grid gap-4 sm:gap-5 ${columnsClass}`}>
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-[#E7E0D6] bg-white"
          >
            <Skeleton className="aspect-[4/5] w-full rounded-none" />
            <div className="space-y-2 p-4">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<PackageSearch className="size-7" />}
        title={
          emptyTitle ||
          (locale === "bn" ? "কোনো পণ্য পাওয়া যায়নি" : "No products found")
        }
        description={
          emptyDescription ||
          (locale === "bn"
            ? "অন্য কোনো ফিল্টার বা সার্চ শব্দ দিয়ে চেষ্টা করুন।"
            : "Try adjusting your filters or searching with different keywords.")
        }
        action={emptyAction}
      />
    );
  }

  return (
    <div className={`grid gap-4 sm:gap-5 ${columnsClass}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
