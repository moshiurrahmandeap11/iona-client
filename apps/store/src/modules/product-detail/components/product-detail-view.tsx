"use client";

import type { ProductVariantResponse } from "@iona/api-client";
import { useLocale, useSession } from "@iona/auth";
import { Badge, Button, EmptyState, PriceDisplay, Separator, Skeleton } from "@iona/ui";
import { cn, formatCount, pickLang, toBengaliDigits } from "@iona/utils";
import {
  CheckCircle2,
  Heart,
  Loader2,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { sanitizeHtml } from "@/lib/sanitize";
import { useAddToCart, useCartDrawer } from "@/modules/cart";
import { ProductCard } from "@/modules/catalog";
import { ReviewsSection } from "@/modules/reviews";
import {
  useProductDetail,
  useRelatedProducts,
  useToggleWishlist,
  useWishlistIds,
} from "../hooks/use-product-detail";
import { ProductGallery } from "./product-gallery";
import { SizeGuideModal } from "./size-guide-modal";

export function ProductDetailView({ slug }: { slug: string }) {
  const { locale } = useLocale();
  const { isAuthenticated } = useSession();
  const router = useRouter();

  const { data: product, isLoading, isError } = useProductDetail(slug);
  const { data: related = [] } = useRelatedProducts(slug);
  const { data: wishlistIds } = useWishlistIds();
  const toggleWishlist = useToggleWishlist();
  const addToCart = useAddToCart();
  const { openDrawer } = useCartDrawer();

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const activeVariants = useMemo(
    () => (product?.variants ?? []).filter((v) => v.is_active),
    [product?.variants],
  );

  // Initialize default selection from first in-stock active variant
  useEffect(() => {
    if (!product) return;
    const options = product.options ?? [];
    if (options.length === 0) return;

    const firstAvailable =
      activeVariants.find((v) => v.available_stock > 0 || v.allow_backorder) ?? activeVariants[0];

    const defaults: Record<string, string> = {};
    if (firstAvailable?.option_values && firstAvailable.option_values.length > 0) {
      for (const sel of firstAvailable.option_values) {
        defaults[sel.option_id] = sel.value_id;
      }
    } else {
      for (const opt of options) {
        if (opt.values?.[0]) defaults[opt.id] = opt.values[0].id;
      }
    }
    setSelectedOptions(defaults);
  }, [product, activeVariants]);

  const resolvedVariant: ProductVariantResponse | undefined = useMemo(() => {
    if (activeVariants.length === 0) return undefined;
    const options = product?.options ?? [];
    if (options.length === 0) return activeVariants[0];

    const selectedValueIds = Object.values(selectedOptions);
    if (selectedValueIds.length === 0) return activeVariants[0];

    return activeVariants.find((variant) => {
      const varIds = variant.option_value_ids ?? [];
      return selectedValueIds.every((id) => varIds.includes(id));
    });
  }, [activeVariants, product?.options, selectedOptions]);

  const handleSelectOption = (optionId: string, valueId: string) => {
    setSelectedOptions((prev) => ({ ...prev, [optionId]: valueId }));
    setQuantity(1);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
          <div className="space-y-4 py-4">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-7 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="size-7" />}
          title={locale === "bn" ? "পণ্যটি পাওয়া যায়নি" : "Product not found"}
          description={
            locale === "bn"
              ? "পণ্যটি হয়তো সরিয়ে নেওয়া হয়েছে বা লিংকটি সঠিক নয়।"
              : "This product may have been removed or the URL is incorrect."
          }
          action={
            <Button asChild>
              <Link href="/products">{locale === "bn" ? "সব পণ্য দেখুন" : "Browse All Products"}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const title = pickLang(product.name, product.name_bn, locale);
  const shortDesc = pickLang(product.short_description, product.short_description_bn, locale);
  const fullDesc = pickLang(product.description, product.description_bn, locale);
  const material = pickLang(product.material, product.material_bn, locale);
  const care = pickLang(product.care_instructions, product.care_instructions_bn, locale);

  const effectivePrice = resolvedVariant?.effective_price ?? product.base_price;
  const effectiveCompare =
    resolvedVariant?.effective_compare_at_price ?? product.compare_at_price;
  const availableStock = resolvedVariant
    ? resolvedVariant.available_stock
    : product.total_available_stock;
  const allowBackorder = resolvedVariant?.allow_backorder ?? false;
  const canPurchase = Boolean(resolvedVariant) && (availableStock > 0 || allowBackorder);
  const maxQty = allowBackorder ? 99 : Math.max(1, availableStock);
  const isWishlisted = wishlistIds?.has(product.id) ?? false;

  const handleAddToCart = (buyNow = false) => {
    if (!resolvedVariant || !canPurchase) return;
    addToCart.mutate(
      { variantId: resolvedVariant.id, quantity },
      {
        onSuccess: () => {
          if (buyNow) {
            router.push("/checkout");
          } else {
            openDrawer();
          }
        },
      },
    );
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    toggleWishlist.mutate({ productId: product.id, isWishlisted });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#6F655E]">
        <Link href="/" className="hover:text-[#5B2333]">
          {locale === "bn" ? "হোম" : "Home"}
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#5B2333]">
          {locale === "bn" ? "সংগ্রহ" : "Shop"}
        </Link>
        {product.category ? (
          <>
            <span>/</span>
            <Link href={`/categories/${product.category.slug}`} className="hover:text-[#5B2333]">
              {pickLang(product.category.name, product.category.name_bn, locale)}
            </Link>
          </>
        ) : null}
        <span>/</span>
        <span className="font-medium text-[#1F1A17]">{title}</span>
      </nav>

      {/* Main PDP grid */}
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={product.images ?? []} title={title} />

        <div className="flex flex-col space-y-5">
          <div>
            {product.category ? (
              <Link
                href={`/categories/${product.category.slug}`}
                className="text-xs font-medium text-[#5B2333] hover:underline"
              >
                {pickLang(product.category.name, product.category.name_bn, locale)}
              </Link>
            ) : null}

            <h1 className="mt-1.5 font-serif text-2xl font-semibold leading-snug text-[#1F1A17] sm:text-3xl">
              {title}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              {product.rating_count > 0 ? (
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 text-xs text-[#6F655E] hover:text-[#1F1A17]"
                >
                  <Star className="size-4 fill-[#B68D40] text-[#B68D40]" />
                  <span className="font-semibold tabular-nums text-[#1F1A17]">
                    {locale === "bn"
                      ? toBengaliDigits(product.rating_avg.toFixed(1))
                      : product.rating_avg.toFixed(1)}
                  </span>
                  <span className="tabular-nums">
                    ({formatCount(product.rating_count, locale)}{" "}
                    {locale === "bn" ? "রিভিউ" : "reviews"})
                  </span>
                </a>
              ) : null}

              {canPurchase ? (
                <Badge variant="success">
                  <CheckCircle2 className="size-3" />
                  <span>
                    {availableStock > 0
                      ? locale === "bn"
                        ? `স্টকে আছে (${formatCount(availableStock, locale)}টি)`
                        : `In stock (${availableStock})`
                      : locale === "bn"
                        ? "প্রি-অর্ডারে উপলব্ধ"
                        : "Available for backorder"}
                  </span>
                </Badge>
              ) : (
                <Badge variant="danger">
                  <XCircle className="size-3" />
                  <span>{locale === "bn" ? "স্টক শেষ" : "Out of stock"}</span>
                </Badge>
              )}
            </div>
          </div>

          <PriceDisplay
            pricePoisha={effectivePrice}
            compareAtPoisha={effectiveCompare}
            locale={locale}
            size="lg"
          />

          {shortDesc ? (
            <p className="text-sm leading-relaxed text-[#4A413B]">{shortDesc}</p>
          ) : null}

          <Separator />

          {/* Option Swatch Pickers */}
          {product.options && product.options.length > 0 ? (
            <div className="space-y-4">
              {product.options.map((option) => {
                const isSize =
                  option.name.toLowerCase().includes("size") || option.name_bn.includes("সাইজ");
                return (
                  <div key={option.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#1F1A17]">
                        {pickLang(option.name, option.name_bn, locale)}
                      </span>
                      {isSize ? (
                        <button
                          type="button"
                          onClick={() => setSizeGuideOpen(true)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#5B2333] hover:underline"
                        >
                          <Ruler className="size-3.5" />
                          <span>{locale === "bn" ? "সাইজ গাইড" : "Size Guide"}</span>
                        </button>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(option.values ?? []).map((val) => {
                        const selected = selectedOptions[option.id] === val.id;
                        return (
                          <button
                            key={val.id}
                            type="button"
                            onClick={() => handleSelectOption(option.id, val.id)}
                            className={cn(
                              "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-all",
                              selected
                                ? "border-[#5B2333] bg-[#5B2333] text-white shadow-xs"
                                : "border-[#D6CCB9] bg-white text-[#1F1A17] hover:border-[#5B2333]",
                            )}
                          >
                            {val.color_hex ? (
                              <span
                                className={cn(
                                  "size-3.5 rounded-full border",
                                  selected ? "border-white/70" : "border-black/15",
                                )}
                                style={{ backgroundColor: val.color_hex }}
                                aria-hidden="true"
                              />
                            ) : null}
                            <span>{pickLang(val.value, val.value_bn, locale)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {!product.options.some(
                (o) => o.name.toLowerCase().includes("size") || o.name_bn.includes("সাইজ"),
              ) ? (
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#5B2333] hover:underline"
                >
                  <Ruler className="size-3.5" />
                  <span>{locale === "bn" ? "সাইজ গাইড দেখুন" : "View Size Guide"}</span>
                </button>
              ) : null}
            </div>
          ) : null}

          {/* Quantity + Actions */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-lg border border-[#D6CCB9] bg-white">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label={locale === "bn" ? "কমান" : "Decrease"}
                  className="flex h-full w-10 items-center justify-center text-[#4A413B] hover:bg-[#F4EFE8] disabled:opacity-40"
                >
                  <Minus className="size-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-semibold tabular-nums text-[#1F1A17]">
                  {formatCount(quantity, locale)}
                </span>
                <button
                  type="button"
                  disabled={quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label={locale === "bn" ? "বাড়ান" : "Increase"}
                  className="flex h-full w-10 items-center justify-center text-[#4A413B] hover:bg-[#F4EFE8] disabled:opacity-40"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <Button
                size="lg"
                className="h-11 flex-1"
                disabled={!canPurchase || addToCart.isPending}
                onClick={() => handleAddToCart(false)}
              >
                {addToCart.isPending ? <Loader2 className="size-4 animate-spin" /> : <ShoppingBag className="size-4" />}
                <span>{locale === "bn" ? "কার্টে যোগ করুন" : "Add to Cart"}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleWishlist}
                disabled={toggleWishlist.isPending}
                aria-label={locale === "bn" ? "পছন্দের তালিকায় রাখুন" : "Toggle wishlist"}
                className="size-11 shrink-0"
              >
                <Heart
                  className={cn(
                    "size-5",
                    isWishlisted ? "fill-[#5B2333] text-[#5B2333]" : "text-[#4A413B]",
                  )}
                />
              </Button>
            </div>

            <Button
              variant="outline"
              size="lg"
              className="h-11 w-full border-[#5B2333] text-[#5B2333] hover:bg-[#F5ECEF]"
              disabled={!canPurchase || addToCart.isPending}
              onClick={() => handleAddToCart(true)}
            >
              {locale === "bn" ? "এখনই অর্ডার করুন" : "Buy Now"}
            </Button>

            {resolvedVariant?.sku ? (
              <p className="text-[11px] text-[#8E847C]">
                SKU: <span className="font-mono">{resolvedVariant.sku}</span>
              </p>
            ) : null}
          </div>

          {/* Delivery / Trust reassurance box */}
          <div className="grid gap-3 rounded-xl border border-[#E7E0D6] bg-white p-4 text-xs text-[#4A413B] sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 size-4 shrink-0 text-[#5B2333]" />
              <div>
                <p className="font-semibold text-[#1F1A17]">
                  {locale === "bn" ? "নেত্রকোনা থেকে ডেলিভারি" : "Dispatched from Netrokona"}
                </p>
                <p className="text-[#6F655E]">
                  {locale === "bn" ? "সারা বাংলাদেশে ২–৫ কর্মদিবস" : "2–5 business days nationwide"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#5B2333]" />
              <div>
                <p className="font-semibold text-[#1F1A17]">
                  {locale === "bn" ? "নিরাপদ পেমেন্ট" : "Flexible Payment"}
                </p>
                <p className="text-[#6F655E]">
                  {locale === "bn" ? "বিকাশ অগ্রিম + ক্যাশ অন ডেলিভারি" : "bKash advance + Cash on Delivery"}
                </p>
              </div>
            </div>
          </div>

          {/* Material & Care specs */}
          {material || care ? (
            <div className="grid gap-3 rounded-xl border border-[#E7E0D6] bg-[#F4EFE8]/70 p-4 text-sm">
              {material ? (
                <div>
                  <span className="font-semibold text-[#1F1A17]">
                    {locale === "bn" ? "ফেব্রিক / উপাদান: " : "Material: "}
                  </span>
                  <span className="text-[#4A413B]">{material}</span>
                </div>
              ) : null}
              {care ? (
                <div>
                  <span className="font-semibold text-[#1F1A17]">
                    {locale === "bn" ? "যত্ন নির্দেশনা: " : "Care Instructions: "}
                  </span>
                  <span className="text-[#4A413B]">{care}</span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Full Description */}
      {fullDesc ? (
        <section className="mt-12 rounded-2xl border border-[#E7E0D6] bg-white p-6 sm:p-8">
          <h2 className="mb-4 font-serif text-xl font-semibold text-[#1F1A17]">
            {locale === "bn" ? "বিস্তারিত বিবরণ" : "Product Description"}
          </h2>
          <div
            className="prose prose-sm max-w-none leading-relaxed text-[#4A413B]"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(fullDesc) }}
          />
        </section>
      ) : null}

      {/* Reviews */}
      <div className="mt-12 border-t border-[#E7E0D6] pt-8">
        <ReviewsSection slug={product.slug} />
      </div>

      {/* Related products */}
      {related.length > 0 ? (
        <section className="mt-14 border-t border-[#E7E0D6] pt-10">
          <h2 className="mb-6 font-serif text-2xl font-semibold text-[#1F1A17]">
            {locale === "bn" ? "আপনার পছন্দ হতে পারে" : "You May Also Like"}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <SizeGuideModal open={sizeGuideOpen} onOpenChange={setSizeGuideOpen} />
    </div>
  );
}
