"use client";

import { useSession } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CopyButton,
  EmptyState,
  Separator,
  Skeleton,
  StatusBadge,
} from "@iona/ui";
import {
  formatCount,
  formatDateTime,
  formatMoney,
  formatPaymentMethod,
  getTrackingMessage,
  pickLang,
} from "@iona/utils";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useMyOrder, useMyOrderTracking } from "../hooks/use-orders";
import { BkashRetryCard } from "./bkash-retry-card";
import { CancelOrderDialog } from "./cancel-order-dialog";

interface OrderDetailViewProps {
  orderNumber: string;
}

function formatShippingAddress(addr?: Record<string, unknown>): string[] {
  if (!addr) return [];
  const keys = ["recipient_name", "phone", "address_line", "area", "district", "division", "landmark"];
  return keys
    .map((k) => addr[k])
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0);
}

export function OrderDetailView({ orderNumber }: OrderDetailViewProps) {
  const { locale } = useSession();
  const [cancelOpen, setCancelOpen] = useState(false);

  const orderQuery = useMyOrder(orderNumber);
  const trackingQuery = useMyOrderTracking(orderNumber);

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <EmptyState
        icon={<Package size={22} />}
        title={pickLang("Order not found", "অর্ডারটি পাওয়া যায়নি", locale)}
        description={pickLang(
          "We could not load this order. It may belong to another account or the number is invalid.", "এই অর্ডারটি লোড করা যায়নি। অর্ডার নম্বরটি যাচাই করুন।", locale,
        )}
        action={
          <Button asChild variant="secondary" size="sm">
            <Link href="/orders">
              <ArrowLeft size={15} />
              {pickLang("Back to orders", "অর্ডার তালিকায় ফিরুন", locale)}
            </Link>
          </Button>
        }
      />
    );
  }

  const order = orderQuery.data;
  const tracking = trackingQuery.data;
  const items = order.items ?? [];
  const timeline = tracking?.timeline ?? [];
  const shipment = tracking?.shipment;
  const addressLines = formatShippingAddress(order.shipping_address);

  const canCancel = order.status.toLowerCase() === "pending";
  const showBkashRetry =
    order.payment_status.toLowerCase() === "rejected" ||
    order.payment_status.toLowerCase() === "failed";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <Button asChild variant="ghost" size="sm" className="-ml-2 text-[#6F655E]">
            <Link href="/orders">
              <ArrowLeft size={15} />
              {pickLang("Back to orders", "আমার অর্ডার", locale)}
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-2xl font-semibold text-[#1F1A17]">
              {order.order_number}
            </h2>
            <CopyButton
              value={order.order_number}
              label={pickLang("Copy", "কপি", locale)}
              copiedLabel={pickLang("Copied", "কপি হয়েছে", locale)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} domain="order" locale={locale} />
            <StatusBadge
              status={order.payment_status}
              domain="payment"
              locale={locale}
            />
            <span className="text-xs text-[#6F655E]">
              {formatDateTime(order.created_at, locale)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canCancel ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setCancelOpen(true)}
            >
              <XCircle size={15} />
              {pickLang("Cancel Order", "অর্ডার বাতিল করুন", locale)}
            </Button>
          ) : null}
        </div>
      </div>

      {/* bKash retry form when payment was rejected/failed */}
      {showBkashRetry ? (
        <BkashRetryCard
          orderNumber={order.order_number}
          customerPhone={order.customer_phone}
          advanceRequired={Math.max(0, order.advance_required - order.advance_paid)}
        />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column: Items & Tracking */}
        <div className="space-y-6 lg:col-span-2">
          {/* Items snapshot */}
          <Card className="border-[#E7E0D6] bg-white">
            <CardHeader className="border-b border-[#E7E0D6] pb-4">
              <CardTitle className="font-serif text-lg font-medium text-[#1F1A17]">
                {pickLang("Order Items", "অর্ডারের পণ্যসমূহ", locale)} (
                {formatCount(items.length, locale)})
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-[#E7E0D6] p-0">
              {items.length === 0 ? (
                <p className="p-6 text-sm text-[#6F655E]">
                  {pickLang("No items found.", "কোনো পণ্য পাওয়া যায়নি।", locale)}
                </p>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex items-start gap-4 p-4 sm:p-5">
                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E7E0D6] bg-[#FAF8F5]">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={pickLang(
                            item.product_name, item.product_name_bn || item.product_name, locale,
                          )}
                          className="size-full object-cover"
                        />
                      ) : (
                        <Package size={20} className="text-[#8E847C]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#1F1A17]">
                        {pickLang(
                          item.product_name, item.product_name_bn || item.product_name, locale,
                        )}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[#6F655E]">
                        {item.variant_title ? <span>{item.variant_title}</span> : null}
                        <span className="font-mono">SKU: {item.sku}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#6F655E] tabular-nums">
                        {formatMoney(item.unit_price, { locale })} ×{" "}
                        {formatCount(item.quantity, locale)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right text-sm font-semibold text-[#1F1A17] tabular-nums">
                      {formatMoney(item.line_total, { locale })}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Tracking & courier timeline */}
          <Card className="border-[#E7E0D6] bg-white">
            <CardHeader className="border-b border-[#E7E0D6] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 font-serif text-lg font-medium text-[#1F1A17]">
                  <Truck size={18} className="text-[#5B2333]" />
                  {pickLang("Tracking Timeline", "ট্র্যাকিং টাইমলাইন", locale)}
                </CardTitle>
                {shipment ? (
                  <StatusBadge
                    status={shipment.status}
                    domain="shipment"
                    locale={locale}
                  />
                ) : null}
              </div>
            </CardHeader>
            <CardContent className="space-y-5 p-5">
              {shipment ? (
                <div className="flex flex-col gap-3 rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6F655E]">
                      {pickLang("Courier", "কুরিয়ার", locale)}
                    </p>
                    <p className="text-sm font-semibold text-[#1F1A17]">
                      {shipment.courier_name}
                    </p>
                    {shipment.tracking_code ? (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#4E453F]">
                          {shipment.tracking_code}
                        </span>
                        <CopyButton
                          value={shipment.tracking_code}
                          label={pickLang("Copy", "কপি", locale)}
                          copiedLabel={pickLang("Copied", "কপি হয়েছে", locale)}
                        />
                      </div>
                    ) : null}
                  </div>
                  {shipment.tracking_url ? (
                    <Button asChild variant="secondary" size="sm">
                      <a
                        href={shipment.tracking_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {pickLang("Track on courier", "কুরিয়ারে দেখুন", locale)}
                        <ExternalLink size={14} />
                      </a>
                    </Button>
                  ) : null}
                </div>
              ) : null}

              {trackingQuery.isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : timeline.length === 0 ? (
                <p className="text-sm text-[#6F655E]">
                  {pickLang(
                    "No tracking updates yet. We will update this as your order moves.", "এখনো কোনো ট্র্যাকিং আপডেট নেই। অর্ডার প্রসেস হলে এখানে দেখা যাবে।", locale,
                  )}
                </p>
              ) : (
                <ol className="relative space-y-5 border-l-2 border-[#E7E0D6] pl-5">
                  {timeline.map((event, idx) => (
                    <li key={`${event.occurred_at}-${idx}`} className="relative">
                      <span
                        className={`absolute top-0.5 -left-[27px] flex size-4 items-center justify-center rounded-full border-2 ${
                          idx === 0
                            ? "border-[#5B2333] bg-[#5B2333] text-white"
                            : "border-[#D6CCB9] bg-white"
                        }`}
                        aria-hidden="true"
                      >
                        {idx === 0 ? <CheckCircle2 size={10} /> : null}
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium text-[#1F1A17]">
                          {getTrackingMessage(event, locale)}
                        </p>
                        {event.note ? (
                          <p className="text-xs text-[#6F655E]">{event.note}</p>
                        ) : null}
                        <p className="text-xs text-[#8E847C]">
                          {formatDateTime(event.occurred_at, locale)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column: Summary & Shipping Address */}
        <div className="space-y-6">
          <Card className="border-[#E7E0D6] bg-white">
            <CardHeader className="border-b border-[#E7E0D6] pb-4">
              <CardTitle className="font-serif text-lg font-medium text-[#1F1A17]">
                {pickLang("Payment Breakdown", "পেমেন্টের বিবরণ", locale)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5 text-sm">
              <div className="flex justify-between text-[#4E453F]">
                <span>{pickLang("Subtotal", "উপমোট", locale)}</span>
                <span className="tabular-nums">
                  {formatMoney(order.subtotal, { locale })}
                </span>
              </div>
              {order.discount_total > 0 ? (
                <div className="flex justify-between text-[#216E4E]">
                  <span>
                    {pickLang("Discount", "ছাড়", locale)}
                    {order.coupon_code ? ` (${order.coupon_code})` : ""}
                  </span>
                  <span className="tabular-nums">
                    -{formatMoney(order.discount_total, { locale })}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between text-[#4E453F]">
                <span>{pickLang("Delivery Charge", "ডেলিভারি চার্জ", locale)}</span>
                <span className="tabular-nums">
                  {formatMoney(order.delivery_charge, { locale })}
                </span>
              </div>

              <Separator className="bg-[#E7E0D6]" />

              <div className="flex justify-between text-base font-semibold text-[#1F1A17]">
                <span>{pickLang("Total", "সর্বমোট", locale)}</span>
                <span className="tabular-nums">
                  {formatMoney(order.total, { locale })}
                </span>
              </div>

              <div className="space-y-2 rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6F655E]">
                    {pickLang("Method", "পদ্ধতি", locale)}
                  </span>
                  <span className="font-medium text-[#1F1A17]">
                    {formatPaymentMethod(order.payment_method, locale)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6F655E]">
                    {pickLang("bKash Advance Required", "বিকাশ অগ্রিম নির্ধারিত", locale)}
                  </span>
                  <span className="font-medium text-[#1F1A17] tabular-nums">
                    {formatMoney(order.advance_required, { locale })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6F655E]">
                    {pickLang("bKash Advance Paid", "বিকাশ অগ্রিম পরিশোধিত", locale)}
                  </span>
                  <span className="font-medium text-[#216E4E] tabular-nums">
                    {formatMoney(order.advance_paid, { locale })}
                  </span>
                </div>
                <Separator className="bg-[#E7E0D6]" />
                <div className="flex justify-between text-sm font-semibold text-[#5B2333]">
                  <span>{pickLang("COD Due", "ডেলিভারির সময় বাকি", locale)}</span>
                  <span className="tabular-nums">
                    {formatMoney(order.cod_due, { locale })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#E7E0D6] bg-white">
            <CardHeader className="border-b border-[#E7E0D6] pb-4">
              <CardTitle className="flex items-center gap-2 font-serif text-lg font-medium text-[#1F1A17]">
                <MapPin size={18} className="text-[#5B2333]" />
                {pickLang("Delivery Address", "ডেলিভারি ঠিকানা", locale)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 p-5 text-sm text-[#4E453F]">
              {addressLines.length > 0 ? (
                addressLines.map((line, idx) => <p key={idx}>{line}</p>)
              ) : (
                <>
                  <p className="font-medium text-[#1F1A17]">{order.customer_name}</p>
                  <p>{order.customer_phone}</p>
                </>
              )}
              {order.customer_note ? (
                <div className="mt-3 rounded-lg bg-[#FAF8F5] p-3 text-xs text-[#6F655E]">
                  <span className="font-medium text-[#1F1A17]">
                    {pickLang("Note: ", "নোট: ", locale)}
                  </span>
                  {order.customer_note}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <CancelOrderDialog
        orderNumber={order.order_number}
        open={cancelOpen}
        onOpenChange={setCancelOpen}
      />
    </div>
  );
}
