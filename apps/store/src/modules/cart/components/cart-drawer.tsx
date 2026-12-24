"use client";

import type { CartItemRead } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { Button, Input, PriceDisplay, Separator, Sheet, SheetBody, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@iona/ui";
import { formatCount, formatMoney, pickLang } from "@iona/utils";
import { AlertTriangle, Loader2, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import Link from "next/link";
import { type KeyboardEvent, useState } from "react";
import {
  useApplyCoupon,
  useCart,
  useCartDrawer,
  useRemoveCartItem,
  useRemoveCoupon,
  useUpdateCartItem,
} from "../hooks/use-cart";

function CartLineItem({
  item,
  compact = false,
  onNavigate,
}: {
  item: CartItemRead;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const { locale } = useLocale();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const title = pickLang(item.product_name, item.product_name_bn, locale);
  const lowStock = !item.allow_backorder && item.available_stock > 0 && item.available_stock < item.quantity;
  const outOfStock = !item.allow_backorder && item.available_stock <= 0;
  const maxQty = item.allow_backorder ? 99 : Math.max(1, item.available_stock);

  return (
    <div className="flex gap-3.5 py-4">
      <Link
        href={`/products/${item.slug}`}
        onClick={onNavigate}
        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E7E0D6] bg-[#F4EFE8]"
      >
        {item.image_url ? (
          <img
            src={item.image_url}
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
          <div className="min-w-0">
            <Link
              href={`/products/${item.slug}`}
              onClick={onNavigate}
              className="line-clamp-2 text-sm font-medium text-[#1F1A17] hover:text-[#5B2333]"
            >
              {title}
            </Link>
            {item.variant_title ? (
              <p className="mt-0.5 text-xs text-[#6F655E]">{item.variant_title}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => removeItem.mutate(item.id)}
            disabled={removeItem.isPending}
            aria-label={locale === "bn" ? "সরান" : "Remove"}
            className="rounded-md p-1 text-[#8E847C] transition-colors hover:bg-[#FBECEE] hover:text-[#9F2A34]"
          >
            <Trash2 className="size-4" />
          </button>
        </div>

        {outOfStock || lowStock ? (
          <p className="mt-1.5 inline-flex items-center gap-1 rounded bg-[#FBF3E4] px-2 py-0.5 text-[11px] font-medium text-[#8C5A16]">
            <AlertTriangle className="size-3 shrink-0" />
            {outOfStock
              ? locale === "bn"
                ? "স্টক শেষ"
                : "Out of stock"
              : locale === "bn"
                ? `মাত্র ${formatCount(item.available_stock, locale)}টি স্টকে আছে`
                : `Only ${item.available_stock} left in stock`}
          </p>
        ) : null}

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-md border border-[#E7E0D6] bg-white">
            <button
              type="button"
              disabled={item.quantity <= 1 || updateItem.isPending}
              onClick={() => updateItem.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
              aria-label={locale === "bn" ? "কমান" : "Decrease"}
              className="flex size-7 items-center justify-center text-[#4A413B] hover:bg-[#F4EFE8] disabled:opacity-40"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="min-w-7 text-center text-xs font-medium tabular-nums text-[#1F1A17]">
              {formatCount(item.quantity, locale)}
            </span>
            <button
              type="button"
              disabled={item.quantity >= maxQty || updateItem.isPending}
              onClick={() => updateItem.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
              aria-label={locale === "bn" ? "বাড়ান" : "Increase"}
              className="flex size-7 items-center justify-center text-[#4A413B] hover:bg-[#F4EFE8] disabled:opacity-40"
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          <div className="text-right">
            <p className="text-sm font-semibold tabular-nums text-[#1F1A17]">
              {formatMoney(item.line_total, { locale })}
            </p>
            {!compact && item.quantity > 1 ? (
              <p className="text-[11px] tabular-nums text-[#8E847C]">
                {formatMoney(item.unit_price, { locale })} × {formatCount(item.quantity, locale)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CouponBox() {
  const { locale } = useLocale();
  const { data: cart } = useCart();
  const applyCoupon = useApplyCoupon();
  const removeCoupon = useRemoveCoupon();
  const [code, setCode] = useState("");

  const submitCoupon = () => {
    if (!code.trim()) return;
    applyCoupon.mutate(code, {
      onSuccess: (res) => {
        if (!res.coupon_error) setCode("");
      },
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      submitCoupon();
    }
  };

  if (cart?.coupon_code) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between rounded-lg border border-[#BFE0CE] bg-[#EAF5EF] px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#216E4E]">
            <Tag className="size-3.5" />
            <span className="font-mono uppercase">{cart.coupon_code}</span>
            {cart.free_delivery ? (
              <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px]">
                {locale === "bn" ? "ফ্রি ডেলিভারি" : "Free delivery"}
              </span>
            ) : null}
          </span>
          <button
            type="button"
            onClick={() => removeCoupon.mutate()}
            disabled={removeCoupon.isPending}
            className="text-[#216E4E] hover:text-[#154A34]"
            aria-label={locale === "bn" ? "কুপন সরান" : "Remove coupon"}
          >
            <X className="size-3.5" />
          </button>
        </div>
        {cart.coupon_error ? (
          <p className="text-xs text-[#9F2A34]">{cart.coupon_error}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={locale === "bn" ? "কুপন কোড লিখুন" : "Enter coupon code"}
          className="h-9 text-xs uppercase"
        />
        <Button
          type="button"
          onClick={submitCoupon}
          variant="outline"
          size="sm"
          disabled={applyCoupon.isPending}
          className="h-9 shrink-0"
        >
          {applyCoupon.isPending ? <Loader2 className="size-3.5 animate-spin" /> : null}
          {locale === "bn" ? "প্রয়োগ" : "Apply"}
        </Button>
      </div>
      {cart?.coupon_error ? (
        <p className="text-xs text-[#9F2A34]">{cart.coupon_error}</p>
      ) : null}
    </div>
  );
}

export function CartDrawer() {
  const { locale } = useLocale();
  const { open, setOpen, closeDrawer } = useCartDrawer();
  const { data: cart, isLoading } = useCart();

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const discount = cart?.discount_total ?? 0;
  const estimated = Math.max(0, subtotal - discount);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full max-w-md flex-col p-0">
        <SheetHeader className="border-b border-[#E7E0D6] px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-serif text-lg">
            <ShoppingBag className="size-5 text-[#5B2333]" />
            <span>{locale === "bn" ? "আপনার কার্ট" : "Your Cart"}</span>
            {cart?.item_count ? (
              <span className="rounded-full bg-[#F5ECEF] px-2 py-0.5 font-sans text-xs font-medium text-[#5B2333] tabular-nums">
                {formatCount(cart.item_count, locale)}
              </span>
            ) : null}
          </SheetTitle>
        </SheetHeader>

        <SheetBody className="flex-1 overflow-y-auto px-5">
          {isLoading ? (
            <div className="space-y-4 py-6">
              {[1, 2].map((n) => (
                <div key={n} className="flex gap-3">
                  <div className="h-24 w-20 animate-pulse rounded-lg bg-[#EFEAE2]" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-[#EFEAE2]" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-[#EFEAE2]" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#F4EFE8] text-[#8E847C]">
                <ShoppingBag className="size-6" />
              </div>
              <p className="font-serif text-lg font-medium text-[#1F1A17]">
                {locale === "bn" ? "আপনার কার্ট এখনো খালি" : "Your cart is empty"}
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#6F655E]">
                {locale === "bn"
                  ? "বোরকা, চুড়ি ও হাতের কাজের ক্রাফট সংগ্রহ থেকে পছন্দের পণ্য যোগ করুন।"
                  : "Browse our modest borka, bangles, and artisan crafts to add items."}
              </p>
              <Button asChild className="mt-5" onClick={closeDrawer}>
                <Link href="/products">
                  {locale === "bn" ? "সংগ্রহ দেখুন" : "Browse Collection"}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-[#E7E0D6]">
              {items.map((item) => (
                <CartLineItem key={item.id} item={item} compact onNavigate={closeDrawer} />
              ))}
            </div>
          )}
        </SheetBody>

        {items.length > 0 ? (
          <SheetFooter className="flex-col gap-3 border-t border-[#E7E0D6] bg-[#FAF8F5] px-5 py-4 sm:flex-col sm:space-x-0">
            <CouponBox />
            <Separator />
            <div className="w-full space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#6F655E]">
                <span>{locale === "bn" ? "উপ-মোট" : "Subtotal"}</span>
                <PriceDisplay pricePoisha={subtotal} locale={locale} size="sm" showDiscountBadge={false} />
              </div>
              {discount > 0 ? (
                <div className="flex items-center justify-between text-[#216E4E]">
                  <span>{locale === "bn" ? "ছাড়" : "Discount"}</span>
                  <span className="font-medium tabular-nums">-{formatMoney(discount, { locale })}</span>
                </div>
              ) : null}
              <div className="flex items-center justify-between pt-1 font-semibold text-[#1F1A17]">
                <span>{locale === "bn" ? "মোট (ডেলিভারি বাদে)" : "Total (excl. delivery)"}</span>
                <span className="tabular-nums">{formatMoney(estimated, { locale })}</span>
              </div>
            </div>
            <div className="grid w-full grid-cols-2 gap-2.5 pt-1">
              <Button asChild variant="outline" onClick={closeDrawer}>
                <Link href="/cart">{locale === "bn" ? "কার্ট দেখুন" : "View Cart"}</Link>
              </Button>
              <Button asChild onClick={closeDrawer}>
                <Link href="/checkout">{locale === "bn" ? "চেকআউট" : "Checkout"}</Link>
              </Button>
            </div>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

export { CartLineItem };
