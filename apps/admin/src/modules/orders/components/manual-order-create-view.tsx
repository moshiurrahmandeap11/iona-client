"use client";

import { PageHeader } from "@/modules/shell";
import type { OrderPaymentMethod } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Textarea,
  toast,
} from "@iona/ui";
import {
  formatCount,
  formatMoney,
  normalizeBdPhone,
  parseTakaToPoisha,
  pickLang,
} from "@iona/utils";
import { ArrowLeft, Minus, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  useCatalogProductsSearch,
  useCreateManualOrder,
  useProductDetailBySlug,
  useShippingZonesForOrder,
} from "../hooks/use-orders";

interface DraftLineItem {
  variant_id: string;
  product_name: string;
  variant_title: string;
  sku: string;
  unit_price: number;
  quantity: number;
  available_stock: number;
}

export function ManualOrderCreateView() {
  const { locale } = useLocale();
  const router = useRouter();
  const createOrder = useCreateManualOrder();
  const { data: zones = [] } = useShippingZonesForOrder();

  // Order metadata
  const [source, setSource] = useState<"phone" | "facebook" | "admin">("phone");
  const [externalRef, setExternalRef] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [division, setDivision] = useState("ময়মনসিংহ");
  const [district, setDistrict] = useState("নেত্রকোনা");
  const [area, setArea] = useState("নেত্রকোনা সদর");
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [shippingZoneId, setShippingZoneId] = useState<string>("");
  const [chargeOverrideTaka, setChargeOverrideTaka] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<OrderPaymentMethod>("cod_with_advance");
  const [bkashSender, setBkashSender] = useState("");
  const [bkashTrxId, setBkashTrxId] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [internalNote, setInternalNote] = useState("");

  // Variant picker state
  const [productSearch, setProductSearch] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [items, setItems] = useState<DraftLineItem[]>([]);

  const { data: products = [] } = useCatalogProductsSearch(productSearch);
  const { data: selectedProduct, isFetching: loadingVariants } =
    useProductDetailBySlug(selectedSlug);

  const activeZone = useMemo(
    () => zones.find((z) => z.id === shippingZoneId) ?? null,
    [zones, shippingZoneId],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
    [items],
  );

  const overridePoisha = chargeOverrideTaka.trim()
    ? parseTakaToPoisha(chargeOverrideTaka)
    : null;
  const deliveryCharge = overridePoisha ?? activeZone?.charge ?? 0;
  const estimatedTotal = subtotal + deliveryCharge;

  const addVariant = (variant: {
    id: string;
    title: string;
    sku: string;
    effective_price: number;
    available_stock: number;
  }) => {
    if (!selectedProduct) return;
    setItems((prev) => {
      const idx = prev.findIndex((x) => x.variant_id === variant.id);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          variant_id: variant.id,
          product_name: pickLang(selectedProduct.name, selectedProduct.name_bn, locale),
          variant_title: variant.title,
          sku: variant.sku,
          unit_price: variant.effective_price,
          quantity: 1,
          available_stock: variant.available_stock,
        },
      ];
    });
  };

  const updateQty = (variantId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.variant_id === variantId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variant_id !== variantId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedPhone = normalizeBdPhone(customerPhone);
    if (!normalizedPhone) {
      toast.error(
        pickLang(
          "Please enter a valid Bangladesh mobile number (01XXXXXXXXX)",
          "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)",
          locale,
        ),
      );
      return;
    }
    if (!customerName.trim() || !addressLine.trim()) {
      toast.error(
        pickLang(
          "Customer name and delivery address are required",
          "গ্রাহকের নাম এবং ঠিকানা আবশ্যক",
          locale,
        ),
      );
      return;
    }
    if (items.length === 0) {
      toast.error(
        pickLang(
          "Add at least one product variant",
          "অন্তত একটি পণ্যের ভ্যারিয়েন্ট যোগ করুন",
          locale,
        ),
      );
      return;
    }

    const normalizedBkash = bkashSender.trim()
      ? normalizeBdPhone(bkashSender) ?? bkashSender.trim()
      : null;

    const created = await createOrder.mutateAsync({
      source,
      external_ref: externalRef.trim() || null,
      customer_name: customerName.trim(),
      customer_phone: normalizedPhone,
      customer_email: customerEmail.trim() || null,
      shipping_address: {
        recipient_name: customerName.trim(),
        phone: normalizedPhone,
        division: division.trim() || "ময়মনসিংহ",
        district: district.trim() || "নেত্রকোনা",
        area: area.trim() || "নেত্রকোনা সদর",
        address_line: addressLine.trim(),
        landmark: landmark.trim() || null,
      },
      shipping_zone_id: shippingZoneId || null,
      delivery_charge_override: overridePoisha,
      coupon_code: couponCode.trim() || null,
      payment_method: paymentMethod,
      bkash_sender_number: normalizedBkash,
      bkash_trx_id: bkashTrxId.trim().toUpperCase() || null,
      customer_note: customerNote.trim() || null,
      internal_note: internalNote.trim() || null,
      items: items.map((i) => ({ variant_id: i.variant_id, quantity: i.quantity })),
    });

    router.push(`/orders/${created.id}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <PageHeader
        title={pickLang("New Manual Order", "নতুন ম্যানুয়াল অর্ডার", locale)}
        description={pickLang(
          "Create an order received via phone call, Facebook Messenger, or directly in admin.",
          "ফোন কল, ফেসবুক মেসেঞ্জার বা সরাসরি অ্যাডমিন থেকে নতুন অর্ডার তৈরি করুন।",
          locale,
        )}
        actions={
          <Link href="/orders">
            <Button type="button" variant="secondary" size="sm">
              <ArrowLeft size={15} />
              {pickLang("Back to Orders", "অর্ডার তালিকায় ফিরুন", locale)}
            </Button>
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Source & Customer */}
          <Card>
            <CardHeader>
              <CardTitle>{pickLang("Order Source & Customer", "অর্ডারের উৎস ও গ্রাহকের তথ্য", locale)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>{pickLang("Order Source", "অর্ডারের উৎস", locale)}</Label>
                  <Select
                    value={source}
                    onValueChange={(v) => setSource(v as "phone" | "facebook" | "admin")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="phone">{pickLang("Phone Order", "ফোন অর্ডার", locale)}</SelectItem>
                      <SelectItem value="facebook">{pickLang("Facebook / Messenger", "ফেসবুক / মেসেঞ্জার", locale)}</SelectItem>
                      <SelectItem value="admin">{pickLang("Admin Direct", "সরাসরি অ্যাডমিন", locale)}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="externalRef">
                    {pickLang("Facebook / External Ref", "ফেসবুক লিংক / রেফারেন্স", locale)}
                  </Label>
                  <Input
                    id="externalRef"
                    value={externalRef}
                    onChange={(e) => setExternalRef(e.target.value)}
                    placeholder="https://fb.com/messages/…"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="customerName">
                    {pickLang("Customer Name *", "গ্রাহকের নাম *", locale)}
                  </Label>
                  <Input
                    id="customerName"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={pickLang("Full name", "পূর্ণ নাম", locale)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="customerPhone">
                    {pickLang("Phone Number *", "মোবাইল নম্বর *", locale)}
                  </Label>
                  <Input
                    id="customerPhone"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="customerEmail">
                    {pickLang("Email (optional)", "ইমেইল (ঐচ্ছিক)", locale)}
                  </Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="customer@example.com"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle>{pickLang("Delivery Address & Zone", "ডেলিভারি ঠিকানা ও জোন", locale)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="division">{pickLang("Division", "বিভাগ", locale)}</Label>
                  <Input
                    id="division"
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="district">{pickLang("District", "জেলা", locale)}</Label>
                  <Input
                    id="district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="area">{pickLang("Area / Upazila", "এলাকা / উপজেলা", locale)}</Label>
                  <Input
                    id="area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="addressLine">
                    {pickLang("Full Address *", "বিস্তারিত ঠিকানা *", locale)}
                  </Label>
                  <Input
                    id="addressLine"
                    required
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder={pickLang("House, road, village", "বাসা, রোড, গ্রাম/মহল্লা", locale)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="landmark">
                    {pickLang("Landmark (optional)", "কাছাকাছি পরিচিত স্থান", locale)}
                  </Label>
                  <Input
                    id="landmark"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>{pickLang("Netrokona Shipping Zone", "ডেলিভারি জোন", locale)}</Label>
                  <Select value={shippingZoneId} onValueChange={setShippingZoneId}>
                    <SelectTrigger>
                      <SelectValue placeholder={pickLang("Select zone", "জোন নির্বাচন করুন", locale)} />
                    </SelectTrigger>
                    <SelectContent>
                      {zones.map((zone) => (
                        <SelectItem key={zone.id} value={zone.id}>
                          {pickLang(zone.name, zone.name_bn, locale)} —{" "}
                          {formatMoney(zone.charge, { locale })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="chargeOverride">
                    {pickLang("Delivery Charge Override (৳)", "ডেলিভারি চার্জ ওভাররাইড (৳)", locale)}
                  </Label>
                  <Input
                    id="chargeOverride"
                    type="number"
                    min="0"
                    step="1"
                    value={chargeOverrideTaka}
                    onChange={(e) => setChargeOverrideTaka(e.target.value)}
                    placeholder={pickLang("Leave empty to use zone rate", "খালি রাখলে জোনের চার্জ হবে", locale)}
                    className="tabular-nums"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Product & Variant Picker */}
          <Card>
            <CardHeader>
              <CardTitle>{pickLang("Order Items", "অর্ডারের পণ্যসমূহ", locale)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#8E847C]"
                />
                <Input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder={pickLang(
                    "Search products to pick variants…",
                    "পণ্য খুঁজুন ও ভ্যারিয়েন্ট বেছে নিন…",
                    locale,
                  )}
                  className="pl-9"
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedSlug(p.slug)}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      selectedSlug === p.slug
                        ? "border-[#5B2333] bg-[#F9F2F4]"
                        : "border-[#E7E0D6] bg-white hover:bg-[#FAF8F5]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#1F1A17]">
                        {pickLang(p.name, p.name_bn, locale)}
                      </p>
                      <p className="text-[11px] text-[#6F655E] tabular-nums">
                        {formatMoney(p.base_price, { locale })} ·{" "}
                        {pickLang("Stock", "স্টক", locale)}:{" "}
                        {formatCount(p.total_available_stock, locale)}
                      </p>
                    </div>
                    <Badge variant={p.in_stock ? "success" : "danger"} className="shrink-0 text-[10px]">
                      {p.in_stock ? pickLang("In stock", "আছে", locale) : pickLang("Out", "শেষ", locale)}
                    </Badge>
                  </button>
                ))}
              </div>

              {selectedSlug ? (
                <div className="rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-3">
                  <p className="mb-2 text-xs font-semibold text-[#1F1A17]">
                    {loadingVariants
                      ? pickLang("Loading variants…", "ভ্যারিয়েন্ট লোড হচ্ছে…", locale)
                      : pickLang("Choose variant to add:", "ভ্যারিয়েন্ট যোগ করুন:", locale)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(selectedProduct?.variants ?? []).map((v) => (
                      <Button
                        key={v.id}
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => addVariant(v)}
                      >
                        <Plus size={13} />
                        <span>{v.title}</span>
                        <span className="text-[#6F655E] tabular-nums">
                          {formatMoney(v.effective_price, { locale })}
                        </span>
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}

              {items.length > 0 ? (
                <div className="divide-y divide-[#EFEAE2] rounded-xl border border-[#E7E0D6]">
                  {items.map((item) => (
                    <div
                      key={item.variant_id}
                      className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#1F1A17]">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-[#6F655E]">
                          {item.variant_title} · <span className="font-mono">{item.sku}</span> ·{" "}
                          {formatMoney(item.unit_price, { locale })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon-sm"
                          onClick={() => updateQty(item.variant_id, -1)}
                        >
                          <Minus size={13} />
                        </Button>
                        <span className="w-7 text-center text-sm font-semibold tabular-nums">
                          {formatCount(item.quantity, locale)}
                        </span>
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon-sm"
                          onClick={() => updateQty(item.variant_id, 1)}
                        >
                          <Plus size={13} />
                        </Button>
                        <div className="w-20 text-right text-sm font-semibold tabular-nums">
                          {formatMoney(item.unit_price * item.quantity, { locale })}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => removeItem(item.variant_id)}
                        >
                          <Trash2 size={14} className="text-[#9F2A34]" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {/* Summary & Payment Sidebar */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{pickLang("Payment & Notes", "পেমেন্ট ও নোট", locale)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>{pickLang("Payment Method", "পেমেন্ট পদ্ধতি", locale)}</Label>
                <Select
                  value={paymentMethod}
                  onValueChange={(v) => setPaymentMethod(v as OrderPaymentMethod)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cod_with_advance">
                      {pickLang("COD (bKash Delivery Advance)", "সিওডি (বিকাশ অগ্রিম)", locale)}
                    </SelectItem>
                    <SelectItem value="bkash_full">
                      {pickLang("Full bKash Send Money", "সম্পূর্ণ বিকাশ", locale)}
                    </SelectItem>
                    <SelectItem value="cod_no_advance">
                      {pickLang("COD (No Advance)", "সিওডি (অগ্রিম ছাড়া)", locale)}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {paymentMethod !== "cod_no_advance" ? (
                <div className="space-y-3 rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] p-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="bkashSender">
                      {pickLang("bKash Sender Number", "বিকাশ সেন্ডার নম্বর", locale)}
                    </Label>
                    <Input
                      id="bkashSender"
                      value={bkashSender}
                      onChange={(e) => setBkashSender(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="bg-white tabular-nums"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="bkashTrxId">
                      {pickLang("bKash TrxID", "বিকাশ TrxID", locale)}
                    </Label>
                    <Input
                      id="bkashTrxId"
                      value={bkashTrxId}
                      onChange={(e) => setBkashTrxId(e.target.value.toUpperCase())}
                      placeholder="ABC123XYZ9"
                      className="bg-white font-mono uppercase"
                    />
                  </div>
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="couponCode">
                  {pickLang("Coupon Code (optional)", "কুপন কোড (ঐচ্ছিক)", locale)}
                </Label>
                <Input
                  id="couponCode"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="EID10"
                  className="font-mono uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customerNote">
                  {pickLang("Customer Note", "গ্রাহকের নোট", locale)}
                </Label>
                <Textarea
                  id="customerNote"
                  rows={2}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="internalNote">
                  {pickLang("Internal Note", "অভ্যন্তরীণ নোট", locale)}
                </Label>
                <Textarea
                  id="internalNote"
                  rows={2}
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                />
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#6F655E]">
                  <span>{pickLang("Subtotal", "সাবটোটাল", locale)}</span>
                  <span className="tabular-nums">{formatMoney(subtotal, { locale })}</span>
                </div>
                <div className="flex justify-between text-[#6F655E]">
                  <span>{pickLang("Delivery Charge", "ডেলিভারি চার্জ", locale)}</span>
                  <span className="tabular-nums">{formatMoney(deliveryCharge, { locale })}</span>
                </div>
                <div className="flex justify-between border-t border-[#EFEAE2] pt-2 text-base font-semibold text-[#1F1A17]">
                  <span>{pickLang("Estimated Total", "আনুমানিক মোট", locale)}</span>
                  <span className="tabular-nums">{formatMoney(estimatedTotal, { locale })}</span>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={createOrder.isPending}>
                {createOrder.isPending
                  ? pickLang("Creating Order…", "অর্ডার তৈরি হচ্ছে…", locale)
                  : pickLang("Create Order", "অর্ডার তৈরি করুন", locale)}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
