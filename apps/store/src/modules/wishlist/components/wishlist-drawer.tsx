"use client";

import { getAppUrls, useLocale, useSession } from "@iona/auth";
import {
  Button,
  PriceDisplay,
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Skeleton,
} from "@iona/ui";
import { formatCount, pickLang } from "@iona/utils";
import { ExternalLink, Heart, ShoppingBag, Trash2, X } from "lucide-react";
import Link from "next/link";
import {
  useRemoveWishlistItem,
  useStoreWishlist,
  useWishlistDrawer,
} from "../hooks/use-wishlist-drawer";

export function WishlistDrawer() {
  const { locale } = useLocale();
  const { isAuthenticated } = useSession();
  const { open, setOpen, closeDrawer } = useWishlistDrawer();
  const { items, total, isLoading, isError, refetch } = useStoreWishlist(open);
  const removeMutation = useRemoveWishlistItem();
  const appUrls = getAppUrls();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full max-w-md flex-col p-0">
        <SheetHeader className="flex flex-row items-center justify-between border-b border-[#E7E0D6] px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-serif text-lg font-medium text-[#1F1A17]">
            <Heart className="size-4.5 text-[#5B2333]" />
            <span>{locale === "bn" ? "পছন্দের তালিকা" : "Wishlist"}</span>
            {isAuthenticated && total > 0 ? (
              <span className="text-xs font-sans font-normal text-[#6F655E]">
                ({formatCount(total, locale)})
              </span>
            ) : null}
          </SheetTitle>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label={locale === "bn" ? "বন্ধ করুন" : "Close"}
            className="rounded-md p-1.5 text-[#6F655E] transition-colors hover:bg-[#EFEAE2] hover:text-[#1F1A17]"
          >
            <X className="size-4" />
          </button>
        </SheetHeader>

        <SheetBody className="flex-1 overflow-y-auto px-5">
          {!isAuthenticated ? (
            <div className="flex h-full flex-col items-center justify-center py-14 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-[#F5ECEF] text-[#5B2333]">
                <Heart className="size-6" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-medium text-[#1F1A17]">
                {locale === "bn" ? "পছন্দের তালিকা দেখতে লগইন করুন" : "Sign in to view your wishlist"}
              </h3>
              <p className="mt-1.5 max-w-xs text-xs text-[#6F655E]">
                {locale === "bn"
                  ? "আপনার পছন্দের বোরকা, চুড়ি ও ক্রাফট সংরক্ষণ করতে অ্যাকাউন্টে সাইন ইন করুন।"
                  : "Save your favourite borka, bangles, and craft items to access them anytime."}
              </p>
              <Button asChild size="sm" className="mt-5">
                <Link href="/login" onClick={closeDrawer}>
                  {locale === "bn" ? "লগইন করুন" : "Sign In"}
                </Link>
              </Button>
            </div>
          ) : isLoading ? (
            <div className="space-y-3 py-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex h-full flex-col items-center justify-center py-14 text-center">
              <p className="text-sm text-[#6F655E]">
                {locale === "bn" ? "উইশলিস্ট লোড করা যায়নি" : "Could not load wishlist"}
              </p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={() => refetch()}>
                {locale === "bn" ? "আবার চেষ্টা করুন" : "Retry"}
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-14 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-[#F4EFE8] text-[#8E847C]">
                <Heart className="size-6" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-medium text-[#1F1A17]">
                {locale === "bn" ? "আপনার উইশলিস্ট খালি" : "Your wishlist is empty"}
              </h3>
              <p className="mt-1.5 max-w-xs text-xs text-[#6F655E]">
                {locale === "bn"
                  ? "পছন্দের পণ্যগুলোতে হার্ট আইকনে ক্লিক করে এখানে সংরক্ষণ করুন।"
                  : "Tap the heart icon on products you love to save them here."}
              </p>
              <Button asChild size="sm" className="mt-5">
                <Link href="/products" onClick={closeDrawer}>
                  {locale === "bn" ? "পণ্য দেখুন" : "Browse Products"}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-[#E7E0D6]">
              {items.map((entry) => {
                const product = entry.product;
                const title = product
                  ? pickLang(product.name, product.name_bn, locale)
                  : locale === "bn"
                    ? "সংরক্ষিত পণ্য"
                    : "Saved product";
                const href = product ? `/products/${product.slug}` : "/products";
                const thumb = product?.primary_image?.secure_url;

                return (
                  <div key={entry.id} className="flex gap-3.5 py-4">
                    <Link
                      href={href}
                      onClick={closeDrawer}
                      className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E7E0D6] bg-[#F4EFE8]"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#8E847C]">
                          <ShoppingBag className="size-5" />
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={href}
                          onClick={closeDrawer}
                          className="line-clamp-2 text-sm font-medium text-[#1F1A17] hover:text-[#5B2333]"
                        >
                          {title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeMutation.mutate(entry.product_id)}
                          disabled={removeMutation.isPending}
                          aria-label={locale === "bn" ? "সরান" : "Remove"}
                          className="rounded-md p-1 text-[#8E847C] transition-colors hover:bg-[#FBECEE] hover:text-[#9F2A34]"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        {product ? (
                          <PriceDisplay
                            pricePoisha={product.base_price}
                            compareAtPoisha={product.compare_at_price}
                            locale={locale}
                            size="sm"
                          />
                        ) : (
                          <span />
                        )}
                        <Link
                          href={href}
                          onClick={closeDrawer}
                          className="text-xs font-medium text-[#5B2333] hover:underline"
                        >
                          {locale === "bn" ? "দেখুন" : "View"}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SheetBody>

        {isAuthenticated && items.length > 0 ? (
          <SheetFooter className="border-t border-[#E7E0D6] bg-[#FAF8F5] px-5 py-4">
            <Button asChild variant="secondary" className="w-full" size="sm">
              <a href={`${appUrls.dashboard}/wishlist`}>
                {locale === "bn" ? "ড্যাশবোর্ডে পুরো তালিকা দেখুন" : "Open Full Wishlist"}
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
