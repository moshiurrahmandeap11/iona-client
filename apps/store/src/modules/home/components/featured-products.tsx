"use client";

import { useLocale } from "@iona/auth";
import { Button } from "@iona/ui";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductGrid, useProducts } from "@/modules/catalog";

export function FeaturedProducts() {
  const { locale } = useLocale();
  const featuredQuery = useProducts({ featured: true, page_size: 8 });
  const fallbackNeeded = !featuredQuery.isLoading && (featuredQuery.data?.items?.length ?? 0) === 0;
  const latestQuery = useProducts({ page_size: 8, sort: "newest" });

  const items = fallbackNeeded
    ? latestQuery.data?.items ?? []
    : featuredQuery.data?.items ?? [];
  const isLoading = featuredQuery.isLoading || (fallbackNeeded && latestQuery.isLoading);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
            {fallbackNeeded
              ? locale === "bn"
                ? "নতুন সংগ্রহ"
                : "New Arrivals"
              : locale === "bn"
                ? "বাছাইকৃত বিশেষ পণ্য"
                : "Featured Pieces"}
          </h2>
          <p className="mt-1 text-sm text-[#6F655E]">
            {locale === "bn"
              ? "আমাদের গ্রাহকদের সবচেয়ে পছন্দের বোরকা, চুড়ি ও ক্রাফট"
              : "Most-loved designs ready to dispatch from Netrokona"}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/products">
            <span>{locale === "bn" ? "সব দেখুন" : "View All"}</span>
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      <ProductGrid
        products={items}
        isLoading={isLoading}
        emptyTitle={locale === "bn" ? "শীঘ্রই নতুন পণ্য আসছে" : "New collection arriving soon"}
        emptyDescription={
          locale === "bn"
            ? "আমাদের নতুন বোরকা, চুড়ি ও ক্রাফট সংগ্রহ আপলোড হচ্ছে। কোনো প্রশ্ন থাকলে লাইভ সাপোর্টে যোগাযোগ করুন।"
            : "We are updating our catalog with fresh arrivals. Reach out on live support for custom requests."
        }
        emptyAction={
          <Button asChild variant="outline">
            <Link href="/support">{locale === "bn" ? "সাপোর্টে যোগাযোগ করুন" : "Contact Support"}</Link>
          </Button>
        }
      />
    </section>
  );
}
