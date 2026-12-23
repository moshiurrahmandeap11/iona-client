"use client";

import { useLocale } from "@iona/auth";
import { Button, Card, CardContent, CardHeader, CardTitle, EmptyState, Separator, Skeleton } from "@iona/ui";
import { formatCount, formatMoney } from "@iona/utils";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCart } from "../hooks/use-cart";
import { CartLineItem, CouponBox } from "./cart-drawer";

export function CartPageView() {
  const { locale } = useLocale();
  const { data: cart, isLoading } = useCart();

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const discount = cart?.discount_total ?? 0;
  const total = Math.max(0, subtotal - discount);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-9 w-48" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={<ShoppingBag className="size-7" />}
          title={locale === "bn" ? "আপনার কার্ট এখনো খালি" : "Your shopping cart is empty"}
          description={
            locale === "bn"
              ? "আমাদের বোরকা, কাচের চুড়ি ও হাতের কাজের ক্রাফট সংগ্রহ ঘুরে দেখুন।"
              : "Explore our modest borka, glass bangles, and handcrafted collection."
          }
          action={
            <Button asChild size="lg">
              <Link href="/products">
                {locale === "bn" ? "কেনাকাটা শুরু করুন" : "Start Shopping"}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h1 className="font-serif text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
          {locale === "bn" ? "শপিং কার্ট" : "Shopping Cart"}
        </h1>
        <span className="text-sm text-[#6F655E] tabular-nums">
          {locale === "bn"
            ? `${formatCount(cart?.item_count ?? items.length, locale)}টি পণ্য`
            : `${cart?.item_count ?? items.length} items`}
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="divide-y divide-[#E7E0D6] p-4 sm:p-6">
            {items.map((item) => (
              <CartLineItem key={item.id} item={item} />
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="lg:sticky lg:top-24">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg">
                {locale === "bn" ? "অর্ডার সারসংক্ষেপ" : "Order Summary"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <CouponBox />
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#6F655E]">
                  <span>{locale === "bn" ? "উপ-মোট" : "Subtotal"}</span>
                  <span className="font-medium tabular-nums text-[#1F1A17]">
                    {formatMoney(subtotal, { locale })}
                  </span>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between text-[#216E4E]">
                    <span>{locale === "bn" ? "কুপন ছাড়" : "Coupon discount"}</span>
                    <span className="font-medium tabular-nums">
                      -{formatMoney(discount, { locale })}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between text-[#6F655E]">
                  <span>{locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery charge"}</span>
                  <span className="text-xs">
                    {cart?.free_delivery
                      ? locale === "bn"
                        ? "ফ্রি"
                        : "Free"
                      : locale === "bn"
                        ? "চেকআউটে হিসাব হবে"
                        : "Calculated at checkout"}
                  </span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-base font-semibold text-[#1F1A17]">
                  <span>{locale === "bn" ? "মোট" : "Total"}</span>
                  <span className="tabular-nums">{formatMoney(total, { locale })}</span>
                </div>
              </div>

              <Button asChild size="lg" className="w-full">
                <Link href="/checkout">
                  <span>{locale === "bn" ? "চেকআউটে যান" : "Proceed to Checkout"}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link href="/products">
                  {locale === "bn" ? "আরো পণ্য দেখুন" : "Continue Shopping"}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
