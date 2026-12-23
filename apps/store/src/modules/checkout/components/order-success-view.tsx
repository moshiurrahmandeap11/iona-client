"use client";

import type { OrderDetailRead } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CopyButton,
  Separator,
  StatusBadge,
} from "@iona/ui";
import { formatCount, formatMoney, pickLang } from "@iona/utils";
import { CheckCircle2, PackageSearch, PhoneCall, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LAST_ORDER_STORAGE_KEY } from "./checkout-view";

export function OrderSuccessView({ orderNumber }: { orderNumber: string }) {
  const { locale } = useLocale();
  const [order, setOrder] = useState<OrderDetailRead | null>(null);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as OrderDetailRead;
        if (parsed.order_number === orderNumber) {
          setOrder(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [orderNumber]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-[#EAF5EF] text-[#216E4E]">
          <CheckCircle2 className="size-8" />
        </div>
        <h1 className="font-serif text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
          {locale === "bn" ? "আপনার অর্ডারটি গৃহীত হয়েছে!" : "Thank you! Your order is placed."}
        </h1>
        <p className="mt-2 text-sm text-[#6F655E]">
          {locale === "bn"
            ? "আয়না থেকে কেনাকাটার জন্য ধন্যবাদ। নিচের অর্ডার নম্বরটি সংরক্ষণ করে রাখুন।"
            : "Thank you for shopping with Iona. Please save your order number below for tracking."}
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-[#E7E0D6] bg-[#FAF8F5] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#6F655E]">
                {locale === "bn" ? "অর্ডার নম্বর" : "Order Number"}
              </p>
              <CardTitle className="mt-0.5 font-mono text-xl font-bold text-[#1F1A17]">
                {orderNumber}
              </CardTitle>
            </div>
            <CopyButton
              value={orderNumber}
              label={locale === "bn" ? "কপি করুন" : "Copy"}
              copiedLabel={locale === "bn" ? "কপি হয়েছে" : "Copied"}
            />
          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-5 sm:p-6">
          {/* Verification note */}
          <div className="flex items-start gap-3 rounded-xl border border-[#EAD3A5] bg-[#FBF3E4] p-4 text-xs leading-relaxed text-[#5F3C0C]">
            <PhoneCall className="mt-0.5 size-4 shrink-0 text-[#8C5A16]" />
            <div>
              <p className="font-semibold">
                {locale === "bn"
                  ? "বিকাশ পেমেন্ট যাচাই সংক্রান্ত তথ্য"
                  : "bKash Verification Note"}
              </p>
              <p className="mt-1">
                {locale === "bn"
                  ? "আমাদের টিম আপনার বিকাশ TrxID ম্যানুয়ালি যাচাই করে অর্ডার কনফার্ম করবে। তথ্যে কোনো অমিল থাকলে আমাদের প্রতিনিধি সরাসরি আপনাকে কল করবেন—অর্ডার কখনোই স্বয়ংক্রিয়ভাবে বাতিল হবে না।"
                  : "Our team manually verifies every bKash TrxID before confirming. If anything needs clarification, we will call you directly—your order will never be auto-cancelled."}
              </p>
            </div>
          </div>

          {order ? (
            <>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={order.status} domain="order" locale={locale} />
                <StatusBadge status={order.payment_status} domain="payment" locale={locale} />
              </div>

              {order.items && order.items.length > 0 ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#1F1A17]">
                    {locale === "bn" ? "অর্ডারকৃত পণ্য" : "Ordered Items"}
                  </p>
                  <div className="divide-y divide-[#E7E0D6] rounded-xl border border-[#E7E0D6] px-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                        <div>
                          <p className="font-medium text-[#1F1A17]">
                            {pickLang(item.product_name, item.product_name_bn, locale)}
                          </p>
                          <p className="text-[#6F655E] tabular-nums">
                            {item.variant_title ? `${item.variant_title} · ` : ""}
                            × {formatCount(item.quantity, locale)}
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums text-[#1F1A17]">
                          {formatMoney(item.line_total, { locale })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <Separator />

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#6F655E]">
                  <span>{locale === "bn" ? "উপ-মোট" : "Subtotal"}</span>
                  <span className="tabular-nums">{formatMoney(order.subtotal, { locale })}</span>
                </div>
                {order.discount_total > 0 ? (
                  <div className="flex justify-between text-[#216E4E]">
                    <span>{locale === "bn" ? "ছাড়" : "Discount"}</span>
                    <span className="tabular-nums">-{formatMoney(order.discount_total, { locale })}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-[#6F655E]">
                  <span>{locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery"}</span>
                  <span className="tabular-nums">{formatMoney(order.delivery_charge, { locale })}</span>
                </div>
                <div className="flex justify-between pt-1 font-semibold text-[#1F1A17]">
                  <span>{locale === "bn" ? "সর্বমোট" : "Total"}</span>
                  <span className="tabular-nums">{formatMoney(order.total, { locale })}</span>
                </div>
                <div className="flex justify-between text-xs text-[#5B2333]">
                  <span>{locale === "bn" ? "প্রয়োজনীয় অগ্রিম" : "Advance required"}</span>
                  <span className="font-semibold tabular-nums">
                    {formatMoney(order.advance_required, { locale })}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#4A413B]">
                  <span>{locale === "bn" ? "ক্যাশ অন ডেলিভারিতে বাকি" : "Cash on Delivery due"}</span>
                  <span className="font-semibold tabular-nums">
                    {formatMoney(order.cod_due, { locale })}
                  </span>
                </div>
              </div>
            </>
          ) : null}

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <Button asChild size="lg">
              <Link href={`/track?order=${encodeURIComponent(orderNumber)}`}>
                <PackageSearch className="size-4" />
                <span>{locale === "bn" ? "অর্ডার ট্র্যাক করুন" : "Track Order"}</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/products">
                <ShoppingBag className="size-4" />
                <span>{locale === "bn" ? "আরো কেনাকাটা করুন" : "Continue Shopping"}</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
