"use client";

import { PageHeader } from "@/modules/shell";
import type { OrderStatus } from "@iona/api-client";
import { Can, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CopyButton,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Separator,
  Skeleton,
  StatusBadge,
  Textarea,
  getStatusLabel,
} from "@iona/ui";
import {
  formatCount,
  formatDateTime,
  formatMoney,
  parseTakaToPoisha,
  pickLang,
  poishaToTaka,
  toTelHref,
} from "@iona/utils";
import {
  ArrowLeft,
  ExternalLink,
  Phone,
  PhoneCall,
  Printer,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  useCancelOrder,
  useLogOrderContact,
  useOrderDetail,
  useOrderPayments,
  useOrderShipments,
  usePatchOrder,
  usePublicStoreSettings,
  useShipOrder,
  useUpdateOrderStatus,
} from "../hooks/use-orders";
import {
  ALLOWED_ORDER_TRANSITIONS,
  getAddressLine,
  getPaymentMethodLabel,
  getSourceLabel,
} from "../utils";
import { OrderInvoicePrint } from "./order-invoice-print";

export function OrderDetailView({ orderId }: { orderId: string }) {
  const { locale } = useLocale();
  const { data: order, isLoading } = useOrderDetail(orderId);
  const { data: payments = [] } = useOrderPayments(orderId);
  const { data: shipments = [] } = useOrderShipments(orderId);
  const { data: storeSettings } = usePublicStoreSettings();

  const updateStatus = useUpdateOrderStatus(orderId);
  const cancelOrder = useCancelOrder(orderId);
  const patchOrder = usePatchOrder(orderId);
  const logContact = useLogOrderContact(orderId);
  const shipOrder = useShipOrder(orderId);

  const [internalNote, setInternalNote] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactNote, setContactNote] = useState("");
  const [shipOpen, setShipOpen] = useState(false);
  const [courierName, setCourierName] = useState("Steadfast");
  const [trackingCode, setTrackingCode] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [deliveryFeeTaka, setDeliveryFeeTaka] = useState("");
  const [shipNote, setShipNote] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[#6F655E]">
          {pickLang("Order not found.", "অর্ডারটি পাওয়া যায়নি।", locale)}
        </p>
        <Link href="/orders">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} />
            {pickLang("Back to Orders", "অর্ডার তালিকায় ফিরুন", locale)}
          </Button>
        </Link>
      </div>
    );
  }

  const nextStatuses: OrderStatus[] = ALLOWED_ORDER_TRANSITIONS[order.status] ?? [];
  const hasUnverifiedBkash =
    order.payment_status === "pending_verification" ||
    order.payment_status === "pending" ||
    payments.some(
      (p) => p.method === "bkash_manual" && p.status !== "verified" && p.status !== "paid",
    );

  const noteValue = internalNote ?? order.internal_note ?? "";

  const handleTransition = async (target: OrderStatus) => {
    if (target === "shipped") {
      setDeliveryFeeTaka(String(poishaToTaka(order.delivery_charge)));
      setShipOpen(true);
      return;
    }
    if (target === "cancelled") {
      setCancelOpen(true);
      return;
    }
    await updateStatus.mutateAsync({ status: target });
  };

  const handleSaveNote = async () => {
    await patchOrder.mutateAsync({ internal_note: noteValue });
  };

  const handleLogContact = async () => {
    if (!contactNote.trim()) return;
    await logContact.mutateAsync(contactNote.trim());
    setContactNote("");
    setContactOpen(false);
  };

  const handleShipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courierName.trim()) return;
    const feePoisha = deliveryFeeTaka.trim()
      ? (parseTakaToPoisha(deliveryFeeTaka) ?? 0)
      : 0;
    await shipOrder.mutateAsync({
      courier_name: courierName.trim(),
      tracking_code: trackingCode.trim() || null,
      tracking_url: trackingUrl.trim() || null,
      cod_amount: order.cod_due,
      delivery_fee: feePoisha,
      note: shipNote.trim() || null,
    });
    setShipOpen(false);
  };

  const handleCancelSubmit = async () => {
    if (!cancelReason.trim()) return;
    await cancelOrder.mutateAsync(cancelReason.trim());
    setCancelReason("");
    setCancelOpen(false);
  };

  return (
    <>
      <OrderInvoicePrint order={order} storeSettings={storeSettings} />

      <div className="print:hidden space-y-5">
        <PageHeader
          title={order.order_number}
          description={`${getSourceLabel(order.source, locale)} · ${formatDateTime(order.created_at, locale)}`}
          actions={
            <>
              <Link href="/orders">
                <Button variant="secondary" size="sm">
                  <ArrowLeft size={15} />
                  {pickLang("Orders", "অর্ডার", locale)}
                </Button>
              </Link>
              <Button variant="secondary" size="sm" onClick={() => window.print()}>
                <Printer size={15} />
                {pickLang("Print Invoice", "ইনভয়েস প্রিন্ট", locale)}
              </Button>
              <Can permission="shipment:create">
                {(order.status === "processing" || order.status === "on_hold") ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      setDeliveryFeeTaka(String(poishaToTaka(order.delivery_charge)));
                      setShipOpen(true);
                    }}
                  >
                    <Truck size={15} />
                    {pickLang("Ship Order", "কুরিয়ারে পাঠান", locale)}
                  </Button>
                ) : null}
              </Can>
            </>
          }
        />

        {/* Status Badges & Allowed State Machine Transitions */}
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status={order.status} domain="order" locale={locale} />
              <StatusBadge
                status={order.payment_status}
                domain="payment"
                locale={locale}
              />
              <Badge variant="default">
                {getPaymentMethodLabel(order.payment_method, locale)}
              </Badge>
              {order.external_ref ? (
                <a
                  href={order.external_ref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#E7E0D6] px-2.5 py-0.5 text-xs text-[#5B2333] hover:underline"
                >
                  {pickLang("External Ref", "রেফারেন্স", locale)}
                  <ExternalLink size={11} />
                </a>
              ) : null}
            </div>

            {nextStatuses.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {nextStatuses.map((target) => (
                  <Can
                    key={target}
                    permission={target === "cancelled" ? "order:cancel" : "order:update"}
                  >
                    <Button
                      size="sm"
                      variant={target === "cancelled" ? "destructive" : "default"}
                      disabled={updateStatus.isPending || cancelOrder.isPending}
                      onClick={() => handleTransition(target)}
                    >
                      {pickLang("Move to", "স্ট্যাটাস:", locale)}{" "}
                      {getStatusLabel(target, "order", locale)}
                    </Button>
                  </Can>
                ))}
              </div>
            ) : null}
          </div>
        </Card>

        {/* Unverified bKash Phone Follow-up Card */}
        {hasUnverifiedBkash ? (
          <Card className="border-[#E7D8B9] bg-[#FBF7EE]">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <PhoneCall size={17} className="text-[#8B6822]" />
                  <h2 className="text-sm font-semibold text-[#1F1A17]">
                    {pickLang(
                      "bKash Payment Follow-up Call",
                      "বিকাশ যাচাইয়ের জন্য গ্রাহককে কল করুন",
                      locale,
                    )}
                  </h2>
                  <Badge variant="accent" className="tabular-nums">
                    {pickLang("Calls", "কল", locale)}:{" "}
                    {formatCount(order.contact_attempts ?? 0, locale)}
                  </Badge>
                </div>
                <p className="text-xs text-[#6F655E]">
                  {order.customer_name} ·{" "}
                  <span className="font-mono font-medium text-[#1F1A17]">
                    {order.customer_phone}
                  </span>
                  {order.last_contacted_at
                    ? ` · ${pickLang("Last contact", "সর্বশেষ যোগাযোগ", locale)}: ${formatDateTime(order.last_contacted_at, locale)}`
                    : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a href={toTelHref(order.customer_phone)}>
                  <Button size="sm" variant="default">
                    <Phone size={14} />
                    {pickLang("Call Customer", "কল করুন", locale)}
                  </Button>
                </a>
                <Can permission="order:update">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setContactOpen(true)}
                  >
                    {pickLang("Log Contact Note", "যোগাযোগ নোট রাখুন", locale)}
                  </Button>
                </Can>
              </div>
            </CardContent>
          </Card>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Left Column */}
          <div className="space-y-5 lg:col-span-2">
            {/* Items */}
            <Card>
              <CardHeader>
                <CardTitle>{pickLang("Order Items", "অর্ডারের পণ্যসমূহ", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-[#EFEAE2]">
                  {(order.items ?? []).map((item) => (
                    <div key={item.id} className="flex items-center gap-3.5 px-5 py-3.5">
                      <div className="size-12 shrink-0 overflow-hidden rounded-lg border border-[#E7E0D6] bg-[#FAF8F5]">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.product_name}
                            className="size-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#1F1A17]">
                          {locale === "bn"
                            ? item.product_name_bn || item.product_name
                            : item.product_name}
                        </p>
                        <p className="text-xs text-[#6F655E]">
                          {item.variant_title ? `${item.variant_title} · ` : ""}
                          <span className="font-mono">{item.sku}</span>
                        </p>
                      </div>
                      <div className="text-right text-sm tabular-nums">
                        <div className="text-xs text-[#6F655E]">
                          {formatMoney(item.unit_price, { locale })} ×{" "}
                          {formatCount(item.quantity, locale)}
                        </div>
                        <div className="font-semibold text-[#1F1A17]">
                          {formatMoney(item.line_total, { locale })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#EFEAE2] bg-[#FAF8F5] px-5 py-4">
                  <div className="ml-auto max-w-xs space-y-1.5 text-sm">
                    <div className="flex justify-between text-[#6F655E]">
                      <span>{pickLang("Subtotal", "সাবটোটাল", locale)}</span>
                      <span className="tabular-nums">{formatMoney(order.subtotal, { locale })}</span>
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
                    <div className="flex justify-between text-[#6F655E]">
                      <span>{pickLang("Delivery Charge", "ডেলিভারি চার্জ", locale)}</span>
                      <span className="tabular-nums">
                        {formatMoney(order.delivery_charge, { locale })}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-base font-semibold text-[#1F1A17]">
                      <span>{pickLang("Total", "মোট", locale)}</span>
                      <span className="tabular-nums">{formatMoney(order.total, { locale })}</span>
                    </div>
                    <div className="flex justify-between text-xs text-[#6F655E]">
                      <span>{pickLang("Advance Paid", "অগ্রিম পরিশোধিত", locale)}</span>
                      <span className="tabular-nums">
                        {formatMoney(order.advance_paid, { locale })}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-[#5B2333]">
                      <span>{pickLang("COD Due", "বকেয়া COD", locale)}</span>
                      <span className="tabular-nums">{formatMoney(order.cod_due, { locale })}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payments */}
            <Card>
              <CardHeader>
                <CardTitle>{pickLang("Payments", "পেমেন্ট রেকর্ড", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {payments.length === 0 ? (
                  <p className="text-xs text-[#6F655E]">
                    {pickLang("No payment records yet.", "কোনো পেমেন্ট রেকর্ড নেই।", locale)}
                  </p>
                ) : (
                  payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E7E0D6] p-3 text-sm"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-medium uppercase text-xs">{p.method}</span>
                          <Badge variant="default" className="text-[10px]">
                            {p.purpose}
                          </Badge>
                          <StatusBadge status={p.status} domain="payment" locale={locale} />
                        </div>
                        {p.bkash_trx_id ? (
                          <div className="flex items-center gap-1.5 text-xs text-[#6F655E]">
                            <span>{p.bkash_sender_number}</span>
                            <span>·</span>
                            <span className="font-mono font-semibold text-[#1F1A17]">
                              {p.bkash_trx_id}
                            </span>
                            <CopyButton
                              value={p.bkash_trx_id}
                              size="icon-sm"
                              variant="ghost"
                              locale={locale}
                            />
                          </div>
                        ) : null}
                        {p.rejection_reason ? (
                          <p className="text-xs text-[#9F2A34]">{p.rejection_reason}</p>
                        ) : null}
                      </div>
                      <div className="text-right font-semibold tabular-nums">
                        {formatMoney(p.amount, { locale })}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Shipments */}
            <Card>
              <CardHeader>
                <CardTitle>{pickLang("Shipments", "কুরিয়ার শিপমেন্ট", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {shipments.length === 0 ? (
                  <p className="text-xs text-[#6F655E]">
                    {pickLang("Not shipped yet.", "এখনো কুরিয়ারে পাঠানো হয়নি।", locale)}
                  </p>
                ) : (
                  shipments.map((s) => (
                    <div
                      key={s.id}
                      className="space-y-2 rounded-lg border border-[#E7E0D6] p-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{s.courier_name}</span>
                          <StatusBadge status={s.status} domain="shipment" locale={locale} />
                        </div>
                        {s.tracking_code ? (
                          <div className="flex items-center gap-1.5 font-mono text-xs">
                            <span>{s.tracking_code}</span>
                            <CopyButton
                              value={s.tracking_code}
                              size="icon-sm"
                              variant="ghost"
                              locale={locale}
                            />
                          </div>
                        ) : null}
                      </div>
                      {s.tracking_url ? (
                        <a
                          href={s.tracking_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#5B2333] hover:underline"
                        >
                          {pickLang("Track Parcel", "পার্সেল ট্র্যাক করুন", locale)}
                          <ExternalLink size={11} />
                        </a>
                      ) : null}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>{pickLang("Customer & Delivery", "গ্রাহক ও ডেলিভারি", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                <p className="font-semibold text-[#1F1A17]">{order.customer_name}</p>
                <div className="flex items-center gap-2">
                  <a
                    href={toTelHref(order.customer_phone)}
                    className="inline-flex items-center gap-1.5 text-[#5B2333] hover:underline tabular-nums"
                  >
                    <Phone size={13} />
                    {order.customer_phone}
                  </a>
                  <CopyButton
                    value={order.customer_phone}
                    size="icon-sm"
                    variant="ghost"
                    locale={locale}
                  />
                </div>
                {order.customer_email ? (
                  <p className="text-xs text-[#6F655E]">{order.customer_email}</p>
                ) : null}
                <Separator />
                <p className="text-xs leading-relaxed text-[#4D443E]">
                  {getAddressLine(order.shipping_address)}
                </p>
                {order.customer_note ? (
                  <div className="rounded-lg bg-[#FAF8F5] p-2.5 text-xs text-[#4D443E]">
                    <span className="font-semibold">
                      {pickLang("Customer note: ", "গ্রাহকের নোট: ", locale)}
                    </span>
                    {order.customer_note}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{pickLang("Internal Note", "অভ্যন্তরীণ নোট", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  rows={3}
                  value={noteValue}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder={pickLang("Staff-only note…", "শুধু স্টাফদের জন্য নোট…", locale)}
                />
                <Can permission="order:update">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    disabled={patchOrder.isPending}
                    onClick={handleSaveNote}
                  >
                    {patchOrder.isPending
                      ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                      : pickLang("Save Note", "নোট সংরক্ষণ করুন", locale)}
                  </Button>
                </Can>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{pickLang("Status Timeline", "স্ট্যাটাস ইতিহাস", locale)}</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 border-l border-[#E7E0D6] pl-4">
                  {(order.status_history ?? []).map((entry) => (
                    <li key={entry.id} className="relative text-xs">
                      <span className="absolute top-1 -left-[21px] size-2.5 rounded-full border-2 border-white bg-[#5B2333]" />
                      <div className="font-semibold text-[#1F1A17]">
                        {getStatusLabel(entry.to_status, "order", locale)}
                      </div>
                      {entry.note ? (
                        <p className="mt-0.5 text-[#4D443E]">{entry.note}</p>
                      ) : null}
                      <p className="mt-0.5 text-[#8E847C]">
                        {formatDateTime(entry.created_at, locale)}
                      </p>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Log Contact Note Modal */}
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {pickLang("Log Customer Contact", "যোগাযোগ নোট রাখুন", locale)}
            </DialogTitle>
            <DialogDescription>
              {pickLang(
                "Record the outcome of your follow-up call with the customer.",
                "গ্রাহকের সাথে ফোনে কথা বলার ফলাফল সংরক্ষণ করুন।",
                locale,
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="contactNote">{pickLang("Note", "নোট", locale)}</Label>
            <Textarea
              id="contactNote"
              rows={3}
              value={contactNote}
              onChange={(e) => setContactNote(e.target.value)}
              placeholder={pickLang(
                "e.g. Called customer, confirmed TrxID sent from cousin's number",
                "যেমন: গ্রাহককে কল করা হয়েছে, উনি সঠিক TrxID নিশ্চিত করেছেন",
                locale,
              )}
            />
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setContactOpen(false)}>
              {pickLang("Cancel", "বাতিল", locale)}
            </Button>
            <Button
              onClick={handleLogContact}
              disabled={!contactNote.trim() || logContact.isPending}
            >
              {pickLang("Save Log", "নোট সংরক্ষণ", locale)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manual Ship Modal */}
      <Dialog open={shipOpen} onOpenChange={setShipOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleShipSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {pickLang("Ship Order via Courier", "কুরিয়ারে অর্ডার পাঠান", locale)}
              </DialogTitle>
              <DialogDescription>
                {pickLang(
                  "Enter manual courier details to create a shipment and mark this order shipped.",
                  "কুরিয়ারের তথ্য দিয়ে শিপমেন্ট তৈরি করুন।",
                  locale,
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="courierName">
                  {pickLang("Courier Name *", "কুরিয়ারের নাম *", locale)}
                </Label>
                <Input
                  id="courierName"
                  required
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="Steadfast / Pathao / RedX / Sundarban"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="trackingCode">
                  {pickLang("Tracking Code", "ট্র্যাকিং কোড", locale)}
                </Label>
                <Input
                  id="trackingCode"
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="trackingUrl">
                  {pickLang("Tracking URL", "ট্র্যাকিং লিংক", locale)}
                </Label>
                <Input
                  id="trackingUrl"
                  type="url"
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deliveryFeeTaka">
                  {pickLang("Actual Courier Fee (৳)", "আসল কুরিয়ার চার্জ (৳)", locale)}
                </Label>
                <Input
                  id="deliveryFeeTaka"
                  type="number"
                  min="0"
                  value={deliveryFeeTaka}
                  onChange={(e) => setDeliveryFeeTaka(e.target.value)}
                  className="tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shipNote">{pickLang("Note", "নোট", locale)}</Label>
                <Textarea
                  id="shipNote"
                  rows={2}
                  value={shipNote}
                  onChange={(e) => setShipNote(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setShipOpen(false)}>
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
              <Button type="submit" disabled={shipOrder.isPending}>
                {shipOrder.isPending
                  ? pickLang("Shipping…", "পাঠানো হচ্ছে…", locale)
                  : pickLang("Confirm Shipment", "শিপমেন্ট নিশ্চিত করুন", locale)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Cancel Order Modal */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{pickLang("Cancel Order", "অর্ডার বাতিল করুন", locale)}</DialogTitle>
            <DialogDescription>
              {pickLang(
                "Please provide a reason for cancelling this order.",
                "অর্ডার বাতিলের কারণ উল্লেখ করুন।",
                locale,
              )}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder={pickLang("Cancellation reason…", "বাতিলের কারণ…", locale)}
          />
          <DialogFooter>
            <Button variant="secondary" onClick={() => setCancelOpen(false)}>
              {pickLang("Back", "ফিরে যান", locale)}
            </Button>
            <Button
              variant="destructive"
              disabled={!cancelReason.trim() || cancelOrder.isPending}
              onClick={handleCancelSubmit}
            >
              {pickLang("Confirm Cancel", "বাতিল নিশ্চিত করুন", locale)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
