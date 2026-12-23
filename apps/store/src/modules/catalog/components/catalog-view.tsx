"use client";

import type { ProductSort } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Button,
  Input,
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetBody,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@iona/ui";
import { formatCount, formatMoney, pickLang } from "@iona/utils";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { useCategoryBySlug, useProductFilters, useProducts } from "../hooks/use-catalog";
import { type ActiveFilters, FilterPanel } from "./filter-sidebar";
import { ProductGrid } from "./product-grid";

export function CatalogView({ categorySlug }: { categorySlug?: string }) {
  const { locale } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const q = searchParams.get("q") || undefined;
  const urlCategory = categorySlug || searchParams.get("category") || undefined;
  const size = searchParams.get("size") || undefined;
  const color = searchParams.get("color") || undefined;
  const minPriceParam = searchParams.get("min_price");
  const maxPriceParam = searchParams.get("max_price");
  const min_price = minPriceParam ? Number(minPriceParam) : undefined;
  const max_price = maxPriceParam ? Number(maxPriceParam) : undefined;
  const in_stock = searchParams.get("in_stock") === "true" ? true : undefined;
  const sort = (searchParams.get("sort") as ProductSort) || "newest";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [searchInput, setSearchInput] = useState(q ?? "");
  useEffect(() => {
    setSearchInput(q ?? "");
  }, [q]);

  const { data: categoryDetail } = useCategoryBySlug(categorySlug);
  const { data: filters } = useProductFilters(urlCategory);
  const { data: productsPage, isLoading } = useProducts({
    category: urlCategory,
    q,
    size,
    color,
    min_price,
    max_price,
    in_stock,
    sort,
    page,
    page_size: 12,
  });

  const basePath = categorySlug ? `/categories/${categorySlug}` : "/products";

  const updateQuery = (patch: Record<string, string | number | boolean | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(patch).forEach(([key, val]) => {
      if (val === undefined || val === "" || val === false) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (!("page" in patch)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  const handleFilterChange = (patch: Partial<ActiveFilters>) => {
    updateQuery(patch);
  };

  const handleReset = () => {
    router.push(basePath);
    setDrawerOpen(false);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    updateQuery({ q: searchInput.trim() || undefined });
  };

  const headingTitle = categoryDetail
    ? pickLang(categoryDetail.name, categoryDetail.name_bn, locale)
    : q
      ? locale === "bn"
        ? `"${q}" এর ফলাফল`
        : `Results for "${q}"`
      : locale === "bn"
        ? "আমাদের সম্পূর্ণ সংগ্রহ"
        : "All Collection";

  const activeChips: { label: string; onClear: () => void }[] = [];
  if (q) activeChips.push({ label: `${locale === "bn" ? "সার্চ" : "Search"}: ${q}`, onClear: () => updateQuery({ q: undefined }) });
  if (size) activeChips.push({ label: `${locale === "bn" ? "সাইজ" : "Size"}: ${size}`, onClear: () => updateQuery({ size: undefined }) });
  if (color) activeChips.push({ label: `${locale === "bn" ? "রং" : "Color"}: ${color}`, onClear: () => updateQuery({ color: undefined }) });
  if (min_price !== undefined) activeChips.push({ label: `${locale === "bn" ? "সর্বনিম্ন" : "Min"}: ${formatMoney(min_price, { locale })}`, onClear: () => updateQuery({ min_price: undefined }) });
  if (max_price !== undefined) activeChips.push({ label: `${locale === "bn" ? "সর্বোচ্চ" : "Max"}: ${formatMoney(max_price, { locale })}`, onClear: () => updateQuery({ max_price: undefined }) });
  if (in_stock) activeChips.push({ label: locale === "bn" ? "স্টকে আছে" : "In stock", onClear: () => updateQuery({ in_stock: undefined }) });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-xs text-[#6F655E]">
        <Link href="/" className="hover:text-[#5B2333]">
          {locale === "bn" ? "হোম" : "Home"}
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#5B2333]">
          {locale === "bn" ? "সংগ্রহ" : "Shop"}
        </Link>
        {categoryDetail ? (
          <>
            <span>/</span>
            <span className="font-medium text-[#1F1A17]">
              {pickLang(categoryDetail.name, categoryDetail.name_bn, locale)}
            </span>
          </>
        ) : null}
      </nav>

      {/* Heading & description */}
      <div className="mb-6 border-b border-[#E7E0D6] pb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
              {headingTitle}
            </h1>
            {categoryDetail?.description || categoryDetail?.description_bn ? (
              <p className="mt-1.5 max-w-2xl text-sm text-[#6F655E]">
                {pickLang(categoryDetail.description, categoryDetail.description_bn, locale)}
              </p>
            ) : null}
            {productsPage ? (
              <p className="mt-1 text-xs text-[#8E847C] tabular-nums">
                {locale === "bn"
                  ? `মোট ${formatCount(productsPage.total, locale)}টি পণ্য`
                  : `${productsPage.total} products found`}
              </p>
            ) : null}
          </div>

          {/* Search + Sort bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={handleSearch} className="relative flex-1 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8E847C]" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={locale === "bn" ? "পণ্য খুঁজুন..." : "Search products..."}
                className="h-9 w-full bg-white pl-9 pr-3 text-xs sm:w-52"
              />
            </form>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              className="h-9 lg:hidden"
            >
              <SlidersHorizontal className="size-3.5" />
              <span>{locale === "bn" ? "ফিল্টার" : "Filters"}</span>
            </Button>

            <Select value={sort} onValueChange={(v) => updateQuery({ sort: v })}>
              <SelectTrigger className="h-9 w-40 bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">{locale === "bn" ? "নতুন পণ্য" : "Newest"}</SelectItem>
                <SelectItem value="popular">{locale === "bn" ? "জনপ্রিয়" : "Popular"}</SelectItem>
                <SelectItem value="price_asc">{locale === "bn" ? "কম দাম থেকে বেশি" : "Price: Low to High"}</SelectItem>
                <SelectItem value="price_desc">{locale === "bn" ? "বেশি দাম থেকে কম" : "Price: High to Low"}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active filter pills */}
        {activeChips.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1 rounded-full border border-[#D6CCB9] bg-white px-2.5 py-1 text-xs text-[#4A413B] hover:border-[#5B2333]"
              >
                <span>{chip.label}</span>
                <X className="size-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-[#5B2333] hover:underline"
            >
              {locale === "bn" ? "সব মুছুন" : "Clear all"}
            </button>
          </div>
        ) : null}
      </div>

      {/* Main layout: Sidebar + Grid */}
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-xl border border-[#E7E0D6] bg-white p-5">
            <FilterPanel
              filters={filters}
              active={{ category: urlCategory, size, color, min_price, max_price, in_stock }}
              hideCategoryList={Boolean(categorySlug)}
              onChange={handleFilterChange}
              onReset={handleReset}
            />
          </div>
        </aside>

        <div className="space-y-8">
          <ProductGrid
            products={productsPage?.items ?? []}
            isLoading={isLoading}
            columnsClass="grid-cols-2 sm:grid-cols-3"
            emptyAction={
              <Button variant="outline" onClick={handleReset}>
                {locale === "bn" ? "সব ফিল্টার রিসেট করুন" : "Reset Filters"}
              </Button>
            }
          />

          {productsPage && productsPage.total_pages > 1 ? (
            <Pagination
              page={productsPage.page}
              totalPages={productsPage.total_pages}
              totalItems={productsPage.total}
              locale={locale}
              onPageChange={(nextPage) => updateQuery({ page: nextPage })}
            />
          ) : null}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="left" className="w-[300px] p-0">
          <SheetHeader className="border-b border-[#E7E0D6] px-5 py-4">
            <SheetTitle className="font-serif text-lg">
              {locale === "bn" ? "ফিল্টার" : "Filters"}
            </SheetTitle>
          </SheetHeader>
          <SheetBody className="px-5 py-5">
            <FilterPanel
              filters={filters}
              active={{ category: urlCategory, size, color, min_price, max_price, in_stock }}
              hideCategoryList={Boolean(categorySlug)}
              onChange={(patch) => {
                handleFilterChange(patch);
                setDrawerOpen(false);
              }}
              onReset={handleReset}
            />
          </SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  );
}
