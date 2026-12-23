"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type AddressResponse, getErrorMessage } from "@iona/api-client";
import { useLocale, useSession } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CopyButton,
  EmptyState,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Textarea,
  toast,
} from "@iona/ui";
import {
  cn,
  createIdempotencyKey,
  formatCount,
  formatMoney,
  isValidBdPhone,
  normalizeBdPhone,
  pickLang,
} from "@iona/utils";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { BD_DIVISIONS, findDivisionByDistrict } from "@/lib/bd-divisions";
import { CouponBox, useCart } from "@/modules/cart";
import {
  useCheckoutQuote,
  usePaymentMethods,
  useSavedAddresses,
  useShippingZones,
  useSubmitCheckout,
} from "../hooks/use-checkout";
import { type CheckoutFormValues, checkoutFormSchema } from "../schemas";

export const LAST_ORDER_STORAGE_KEY = "iona_last_order_detail";

export function CheckoutView() {
  const { locale } = useLocale();
  const { user, isAuthenticated } = useSession();
  const router = useRouter();

  const { data: cart, isLoading: cartLoading } = useCart();
  const { data: zones = [], isLoading: zonesLoading } = useShippingZones();
  const { data: paymentMethods } = usePaymentMethods();
  const { data: savedAddresses = [] } = useSavedAddresses();
  const submitCheckout = useSubmitCheckout();

  // Stable Idempotency-Key per checkout attempt
  const idempotencyKeyRef = useRef<string>("");
  if (!idempotencyKeyRef.current) {
    idempotencyKeyRef.current = createIdempotencyKey();
  }

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [bkashFieldError, setBkashFieldError] = useState<string | null>(null);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customer_name: "",
      customer_phone: "",
      customer_email: "",
      division: "Mymensingh",
      district: "Netrokona",
      area: "",
      address_line: "",
      landmark: "",
      shipping_zone_id: "",
      payment_method: "cod_with_advance",
      bkash_sender_number: "",
      bkash_trx_id: "",
      customer_note: "",
    },
  });

  const watchedDivision = form.watch("division");
  const watchedDistrict = form.watch("district");
  const watchedZoneId = form.watch("shipping_zone_id");
  const watchedPaymentMethod = form.watch("payment_method");
  const watchedPhone = form.watch("customer_phone");

  // Prefill user profile info once available
  useEffect(() => {
    if (!user) return;
    if (!form.getValues("customer_name") && user.full_name) {
      form.setValue("customer_name", user.full_name);
    }
    if (!form.getValues("customer_phone") && user.phone) {
      form.setValue("customer_phone", user.phone);
    }
    if (!form.getValues("customer_email") && user.email) {
      form.setValue("customer_email", user.email);
    }
  }, [user, form]);

  // Select default shipping zone when zones load
  useEffect(() => {
    if (zones.length === 0) return;
    if (form.getValues("shipping_zone_id")) return;
    const netrokona = zones.find(
      (z) =>
        z.name.toLowerCase().includes("netrokona") ||
        z.name_bn.includes("নেত্রকোনা") ||
        (z.districts ?? []).some((d) => d.toLowerCase() === "netrokona"),
    );
    form.setValue("shipping_zone_id", netrokona?.id ?? zones[0]!.id);
  }, [zones, form]);

  // Auto-match shipping zone when district changes
  useEffect(() => {
    if (!watchedDistrict || zones.length === 0) return;
    const lower = watchedDistrict.toLowerCase();
    const matched = zones.find((z) =>
      (z.districts ?? []).some((d) => d.toLowerCase() === lower),
    );
    if (matched) {
      form.setValue("shipping_zone_id", matched.id);
    }
  }, [watchedDistrict, zones, form]);

  const applySavedAddress = (addr: AddressResponse) => {
    setSelectedAddressId(addr.id);
    form.setValue("customer_name", addr.recipient_name, { shouldValidate: true });
    form.setValue("customer_phone", addr.phone, { shouldValidate: true });
    form.setValue("division", addr.division || findDivisionByDistrict(addr.district) || "Dhaka", {
      shouldValidate: true,
    });
    form.setValue("district", addr.district, { shouldValidate: true });
    form.setValue("area", addr.area, { shouldValidate: true });
    form.setValue("address_line", addr.address_line, { shouldValidate: true });
    form.setValue("landmark", addr.landmark ?? "");
  };

  // Auto-apply default saved address on initial load for logged-in customers
  const appliedDefaultRef = useRef(false);
  useEffect(() => {
    if (appliedDefaultRef.current || savedAddresses.length === 0) return;
    const def = savedAddresses.find((a) => a.is_default) ?? savedAddresses[0];
    if (def) {
      appliedDefaultRef.current = true;
      applySavedAddress(def);
    }
  }, [savedAddresses]);

  const districtsForDivision = useMemo(() => {
    return BD_DIVISIONS.find((d) => d.en === watchedDivision)?.districts ?? [];
  }, [watchedDivision]);

  const items = cart?.items ?? [];
  const { data: quote, isFetching: quoteLoading } = useCheckoutQuote({
    shippingZoneId: watchedZoneId,
    district: watchedDistrict,
    couponCode: cart?.coupon_code,
    paymentMethod: watchedPaymentMethod,
    customerPhone: watchedPhone,
    enabled: items.length > 0,
  });

  const advanceRequired = quote?.advance_required ?? 0;
  const bkashRequired = quote?.bkash_required ?? (watchedPaymentMethod === "bkash_full" || advanceRequired > 0);
  const isFreeNoAdvanceCod =
    quote?.payment_method === "cod_no_advance" || (quote?.free_delivery && watchedPaymentMethod === "cod_with_advance" && advanceRequired === 0);

  const onSubmit = form.handleSubmit(async (values) => {
    setBkashFieldError(null);

    if (bkashRequired) {
      if (!values.bkash_sender_number || !isValidBdPhone(values.bkash_sender_number)) {
        setBkashFieldError(
          locale === "bn"
            ? "বিকাশ সেন্ডার মোবাইল নম্বর সঠিকভাবে লিখুন (01XXXXXXXXX)।"
            : "Enter a valid bKash sender phone number.",
        );
        return;
      }
      if (!values.bkash_trx_id || values.bkash_trx_id.trim().length < 6) {
        setBkashFieldError(
          locale === "bn"
            ? "সঠিক বিকাশ Transaction ID (TrxID) লিখুন।"
            : "Enter a valid bKash Transaction ID (TrxID).",
        );
        return;
      }
    }

    const normalizedPhone = normalizeBdPhone(values.customer_phone);

    try {
      const res = await submitCheckout.mutateAsync({
        idempotencyKey: idempotencyKeyRef.current,
        body: {
          customer_name: values.customer_name,
          customer_phone: normalizedPhone,
          customer_email: values.customer_email?.trim() || null,
          shipping_address: {
            recipient_name: values.customer_name,
            phone: normalizedPhone,
            division: values.division,
            district: values.district,
            area: values.area,
            address_line: values.address_line,
            landmark: values.landmark?.trim() || null,
          },
          shipping_zone_id: values.shipping_zone_id,
          coupon_code: cart?.coupon_code || null,
          payment_method: values.payment_method,
          bkash_sender_number: bkashRequired && values.bkash_sender_number
            ? normalizeBdPhone(values.bkash_sender_number)
            : null,
          bkash_trx_id: bkashRequired && values.bkash_trx_id
            ? values.bkash_trx_id.trim().toUpperCase()
            : null,
          customer_note: values.customer_note?.trim() || null,
        },
      });

      try {
        window.sessionStorage.setItem(
          LAST_ORDER_STORAGE_KEY,
          JSON.stringify(res.order),
        );
      } catch {
        // Ignore storage errors
      }

      // Reset key after successful submission so future orders get a new key
      idempotencyKeyRef.current = createIdempotencyKey();
      toast.success(locale === "bn" ? "অর্ডার সফলভাবে সম্পন্ন হয়েছে!" : "Order placed successfully!");
      router.push(`/order-success/${encodeURIComponent(res.order.order_number)}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  });

  if (cartLoading || zonesLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-9 w-56" />
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <Skeleton className="h-[520px] w-full rounded-2xl" />
          <Skeleton className="h-[420px] w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="size-7" />}
          title={locale === "bn" ? "চেকআউট করার জন্য কার্ট খালি" : "Your cart is empty"}
          description={
            locale === "bn"
              ? "অর্ডার করার আগে অনুগ্রহ করে কার্টে কমপক্ষে একটি পণ্য যোগ করুন।"
              : "Please add at least one product to your cart before checking out."
          }
          action={
            <Button asChild size="lg">
              <Link href="/products">{locale === "bn" ? "পণ্য দেখুন" : "Browse Collection"}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const bkashNumber = paymentMethods?.bkash_number || "01700000000";
  const bkashInstructions =
    locale === "bn"
      ? paymentMethods?.bkash_instructions_bn ||
        "উপরের বিকাশ পার্সোনাল নম্বরে Send Money করে সেন্ডার নম্বর ও TrxID দিন।"
      : paymentMethods?.bkash_instructions_en ||
        "Send Money to the bKash Personal number above and provide sender number & TrxID.";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
            {locale === "bn" ? "চেকআউট" : "Checkout"}
          </h1>
          <p className="mt-1 text-sm text-[#6F655E]">
            {locale === "bn"
              ? "অ্যাকাউন্ট ছাড়াই (গেস্ট) দ্রুত অর্ডার সম্পন্ন করুন।"
              : "Complete your order quickly as a guest or signed-in customer."}
          </p>
        </div>
        {!isAuthenticated ? (
          <Link
            href="/login?next=/checkout"
            className="text-xs font-medium text-[#5B2333] hover:underline"
          >
            {locale === "bn" ? "আগে থেকে অ্যাকাউন্ট আছে? লগইন করুন" : "Already have an account? Sign in"}
          </Link>
        ) : null}
      </div>

      <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_390px]">
        {/* Left: Shipping + Zone + Payment */}
        <div className="space-y-6">
          {/* Saved addresses quick pick */}
          {isAuthenticated && savedAddresses.length > 0 ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-serif text-base">
                  <MapPin className="size-4 text-[#5B2333]" />
                  <span>{locale === "bn" ? "সংরক্ষিত ঠিকানা থেকে বেছে নিন" : "Quick-Pick Saved Address"}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2.5 sm:grid-cols-2">
                {savedAddresses.map((addr) => {
                  const selected = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className={cn(
                        "rounded-xl border p-3 text-left text-xs transition-colors",
                        selected
                          ? "border-[#5B2333] bg-[#F5ECEF]"
                          : "border-[#E7E0D6] bg-white hover:border-[#D6CCB9]",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1F1A17]">{addr.label}</span>
                        {addr.is_default ? (
                          <Badge variant="accent" className="text-[10px]">
                            {locale === "bn" ? "ডিফল্ট" : "Default"}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[#4A413B]">
                        {addr.recipient_name} · {addr.phone}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[#6F655E]">
                        {addr.address_line}, {addr.area}, {addr.district}
                      </p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          ) : null}

          {/* Customer & Shipping Address */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg">
                {locale === "bn" ? "১. ডেলিভারির তথ্য" : "1. Delivery Details"}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="customer_name">
                  {locale === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
                </Label>
                <Input
                  id="customer_name"
                  placeholder={locale === "bn" ? "আপনার নাম লিখুন" : "Your full name"}
                  {...form.register("customer_name")}
                />
                {form.formState.errors.customer_name ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.customer_name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customer_phone">
                  {locale === "bn" ? "মোবাইল নম্বর *" : "Mobile Number *"}
                </Label>
                <Input
                  id="customer_phone"
                  type="tel"
                  placeholder="017XXXXXXXX"
                  className="tabular-nums"
                  {...form.register("customer_phone")}
                />
                {form.formState.errors.customer_phone ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.customer_phone.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="customer_email">
                  {locale === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (optional)"}
                </Label>
                <Input
                  id="customer_email"
                  type="email"
                  placeholder="you@example.com"
                  {...form.register("customer_email")}
                />
                {form.formState.errors.customer_email ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.customer_email.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label>{locale === "bn" ? "বিভাগ *" : "Division *"}</Label>
                <Select
                  value={watchedDivision}
                  onValueChange={(val) => {
                    form.setValue("division", val, { shouldValidate: true });
                    const firstDist = BD_DIVISIONS.find((d) => d.en === val)?.districts[0] ?? "";
                    form.setValue("district", firstDist, { shouldValidate: true });
                  }}
                >
                  <SelectTrigger className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BD_DIVISIONS.map((div) => (
                      <SelectItem key={div.en} value={div.en}>
                        {pickLang(div.en, div.bn, locale)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>{locale === "bn" ? "জেলা *" : "District *"}</Label>
                <Select
                  value={watchedDistrict}
                  onValueChange={(val) =>
                    form.setValue("district", val, { shouldValidate: true })
                  }
                >
                  <SelectTrigger className="bg-white">
                    <SelectValue placeholder={locale === "bn" ? "জেলা বেছে নিন" : "Select district"} />
                  </SelectTrigger>
                  <SelectContent>
                    {districtsForDivision.map((dist) => (
                      <SelectItem key={dist} value={dist}>
                        {dist}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.district ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.district.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="area">
                  {locale === "bn" ? "থানা / উপজেলা / এলাকা *" : "Area / Thana *"}
                </Label>
                <Input
                  id="area"
                  placeholder={locale === "bn" ? "যেমন: নেত্রকোনা সদর / ধানমন্ডি" : "e.g. Netrokona Sadar"}
                  {...form.register("area")}
                />
                {form.formState.errors.area ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.area.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address_line">
                  {locale === "bn" ? "বিস্তারিত ঠিকানা *" : "Full Street Address *"}
                </Label>
                <Textarea
                  id="address_line"
                  rows={2}
                  placeholder={
                    locale === "bn"
                      ? "বাসা/হোল্ডিং নম্বর, রোড, গ্রাম বা মহল্লা"
                      : "House, road, village or street details"
                  }
                  {...form.register("address_line")}
                />
                {form.formState.errors.address_line ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.address_line.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="landmark">
                  {locale === "bn" ? "ল্যান্ডমার্ক / বিশেষ নির্দেশনা (ঐচ্ছিক)" : "Landmark (optional)"}
                </Label>
                <Input
                  id="landmark"
                  placeholder={locale === "bn" ? "কাছাকাছি পরিচিত স্থান" : "Nearby landmark"}
                  {...form.register("landmark")}
                />
              </div>
            </CardContent>
          </Card>

          {/* Shipping Zone Selector */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 font-serif text-lg">
                <Truck className="size-4.5 text-[#5B2333]" />
                <span>{locale === "bn" ? "২. ডেলিভারি জোন (নেত্রকোনা থেকে)" : "2. Delivery Zone (from Netrokona)"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {zones.map((zone) => {
                const selected = watchedZoneId === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() =>
                      form.setValue("shipping_zone_id", zone.id, { shouldValidate: true })
                    }
                    className={cn(
                      "flex items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all",
                      selected
                        ? "border-[#5B2333] bg-[#F5ECEF] ring-1 ring-[#5B2333]/20"
                        : "border-[#E7E0D6] bg-white hover:border-[#D6CCB9]",
                    )}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1F1A17]">
                        {pickLang(zone.name, zone.name_bn, locale)}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6F655E]">
                        {pickLang(zone.estimated_days, zone.estimated_days_bn, locale)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-[#5B2333]">
                      {cart?.free_delivery ? (
                        <span className="text-[#216E4E]">
                          {locale === "bn" ? "ফ্রি" : "Free"}
                        </span>
                      ) : (
                        formatMoney(zone.charge, { locale })
                      )}
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Payment Method + bKash Personal Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 font-serif text-lg">
                <Smartphone className="size-4.5 text-[#5B2333]" />
                <span>{locale === "bn" ? "৩. পেমেন্ট পদ্ধতি" : "3. Payment Method"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => form.setValue("payment_method", "cod_with_advance")}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-all",
                    watchedPaymentMethod === "cod_with_advance"
                      ? "border-[#5B2333] bg-[#F5ECEF] ring-1 ring-[#5B2333]/20"
                      : "border-[#E7E0D6] bg-white hover:border-[#D6CCB9]",
                  )}
                >
                  <p className="text-sm font-semibold text-[#1F1A17]">
                    {isFreeNoAdvanceCod
                      ? locale === "bn"
                        ? "ক্যাশ অন ডেলিভারি (কোনো অগ্রিম নেই)"
                        : "Cash on Delivery (No Advance)"
                      : locale === "bn"
                        ? "ক্যাশ অন ডেলিভারি (ডেলিভারি চার্জ অগ্রিম)"
                        : "Cash on Delivery (Advance Delivery Fee)"}
                  </p>
                  <p className="mt-1 text-xs text-[#6F655E]">
                    {isFreeNoAdvanceCod
                      ? locale === "bn"
                        ? "ফ্রি ডেলিভারি কুপন প্রয়োগ হয়েছে—পণ্য হাতে পেয়ে পুরো টাকা দিন।"
                        : "Free delivery applied—pay full amount on delivery."
                      : locale === "bn"
                        ? "শুধু ডেলিভারি চার্জ বিকাশে অগ্রিম দিয়ে বাকি টাকা পণ্য হাতে পেয়ে দিন।"
                        : "Send only the delivery charge via bKash now; pay the rest on delivery."}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => form.setValue("payment_method", "bkash_full")}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-all",
                    watchedPaymentMethod === "bkash_full"
                      ? "border-[#5B2333] bg-[#F5ECEF] ring-1 ring-[#5B2333]/20"
                      : "border-[#E7E0D6] bg-white hover:border-[#D6CCB9]",
                  )}
                >
                  <p className="text-sm font-semibold text-[#1F1A17]">
                    {locale === "bn" ? "সম্পূর্ণ বিকাশ পেমেন্ট" : "Full bKash Payment"}
                  </p>
                  <p className="mt-1 text-xs text-[#6F655E]">
                    {locale === "bn"
                      ? "সম্পূর্ণ অর্ডার মূল্য একসাথে বিকাশ পার্সোনাল নম্বরে Send Money করুন।"
                      : "Pay the complete order amount upfront via bKash Send Money."}
                  </p>
                </button>
              </div>

              {/* bKash Personal Instruction Card */}
              {bkashRequired ? (
                <div className="space-y-4 rounded-xl border border-[#EABFC4] bg-[#FDF5F7] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#5B2333]">
                        {locale === "bn"
                          ? "বিকাশ পার্সোনাল (Send Money)"
                          : "bKash Personal (Send Money)"}
                      </p>
                      <p className="mt-0.5 font-mono text-xl font-bold tracking-wide text-[#1F1A17] tabular-nums">
                        {bkashNumber}
                      </p>
                    </div>
                    <CopyButton
                      value={bkashNumber}
                      label={locale === "bn" ? "নম্বর কপি" : "Copy number"}
                      copiedLabel={locale === "bn" ? "কপি হয়েছে" : "Copied"}
                    />
                  </div>

                  {advanceRequired > 0 ? (
                    <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] bg-white px-3.5 py-2.5 text-sm">
                      <span className="text-[#4A413B]">
                        {watchedPaymentMethod === "bkash_full"
                          ? locale === "bn"
                            ? "মোট পাঠানোর পরিমাণ"
                            : "Total to send"
                          : locale === "bn"
                            ? "অগ্রিম পাঠানোর পরিমাণ (ডেলিভারি চার্জ)"
                            : "Advance to send (delivery fee)"}
                      </span>
                      <span className="font-bold tabular-nums text-[#5B2333]">
                        {formatMoney(advanceRequired, { locale })}
                      </span>
                    </div>
                  ) : null}

                  <p className="text-xs leading-relaxed text-[#4A413B]">{bkashInstructions}</p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="bkash_sender_number">
                        {locale === "bn" ? "যে নম্বর থেকে টাকা পাঠিয়েছেন *" : "bKash Sender Number *"}
                      </Label>
                      <Input
                        id="bkash_sender_number"
                        type="tel"
                        placeholder="017XXXXXXXX"
                        className="bg-white tabular-nums"
                        {...form.register("bkash_sender_number")}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="bkash_trx_id">
                        {locale === "bn" ? "Transaction ID (TrxID) *" : "Transaction ID (TrxID) *"}
                      </Label>
                      <Input
                        id="bkash_trx_id"
                        placeholder="e.g. BKA1234567"
                        className="bg-white font-mono uppercase"
                        {...form.register("bkash_trx_id")}
                      />
                    </div>
                  </div>

                  {bkashFieldError ? (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-[#9F2A34]">
                      <AlertCircle className="size-3.5 shrink-0" />
                      {bkashFieldError}
                    </p>
                  ) : null}

                  <p className="flex items-start gap-2 rounded-lg bg-white/80 p-2.5 text-[11px] text-[#6F655E]">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#216E4E]" />
                    <span>
                      {locale === "bn"
                        ? "আমাদের টিম ম্যানুয়ালি TrxID যাচাই করে অর্ডার কনফার্ম করবে। প্রয়োজনে আমরা আপনাকে সরাসরি কল করবো—অর্ডার অটো-বাতিল হবে না।"
                        : "Our team manually verifies your TrxID and confirms your order. If needed we will call you directly—no auto-cancellation."}
                    </span>
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 rounded-xl border border-[#BFE0CE] bg-[#EAF5EF] p-4 text-xs text-[#216E4E]">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>
                    {locale === "bn"
                      ? "এই অর্ডারে কোনো অগ্রিম বিকাশ পেমেন্ট লাগবে না। পণ্য হাতে পেয়ে পরিশোধ করুন।"
                      : "No advance bKash payment is required for this order. Pay when you receive your parcel."}
                  </span>
                </div>
              )}

              <div className="space-y-1.5 pt-1">
                <Label htmlFor="customer_note">
                  {locale === "bn" ? "অর্ডার সম্পর্কে নোট (ঐচ্ছিক)" : "Order Note (optional)"}
                </Label>
                <Textarea
                  id="customer_note"
                  rows={2}
                  placeholder={
                    locale === "bn"
                      ? "সাইজ, ডেলিভারির সময় বা প্যাকেজিং সংক্রান্ত কোনো অনুরোধ"
                      : "Any note about sizing, delivery time, or gift wrapping"
                  }
                  {...form.register("customer_note")}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Order Summary */}
        <div>
          <Card className="lg:sticky lg:top-24">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg">
                {locale === "bn" ? "অর্ডার সারসংক্ষেপ" : "Order Summary"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#1F1A17]">
                        {pickLang(item.product_name, item.product_name_bn, locale)}
                      </p>
                      <p className="text-[#6F655E] tabular-nums">
                        {item.variant_title ? `${item.variant_title} · ` : ""}
                        × {formatCount(item.quantity, locale)}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-[#1F1A17]">
                      {formatMoney(item.line_total, { locale })}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />
              <CouponBox />
              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#6F655E]">
                  <span>{locale === "bn" ? "উপ-মোট" : "Subtotal"}</span>
                  <span className="tabular-nums text-[#1F1A17]">
                    {formatMoney(quote?.subtotal ?? cart?.subtotal ?? 0, { locale })}
                  </span>
                </div>
                {(quote?.discount_total ?? cart?.discount_total ?? 0) > 0 ? (
                  <div className="flex justify-between text-[#216E4E]">
                    <span>{locale === "bn" ? "কুপন ছাড়" : "Discount"}</span>
                    <span className="font-medium tabular-nums">
                      -{formatMoney(quote?.discount_total ?? cart?.discount_total ?? 0, { locale })}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between text-[#6F655E]">
                  <span>{locale === "bn" ? "ডেলিভারি চার্জ" : "Delivery charge"}</span>
                  <span className="tabular-nums text-[#1F1A17]">
                    {quoteLoading
                      ? "..."
                      : quote?.free_delivery
                        ? locale === "bn"
                          ? "ফ্রি"
                          : "Free"
                        : formatMoney(quote?.delivery_charge ?? 0, { locale })}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-semibold text-[#1F1A17]">
                  <span>{locale === "bn" ? "সর্বমোট" : "Total"}</span>
                  <span className="tabular-nums">
                    {formatMoney(
                      quote?.total ?? Math.max(0, (cart?.subtotal ?? 0) - (cart?.discount_total ?? 0)),
                      { locale },
                    )}
                  </span>
                </div>

                {quote ? (
                  <div className="mt-2 space-y-1.5 rounded-lg bg-[#FAF8F5] p-3 text-xs">
                    <div className="flex justify-between font-medium text-[#5B2333]">
                      <span>{locale === "bn" ? "এখন বিকাশে অগ্রিম" : "Advance via bKash now"}</span>
                      <span className="tabular-nums">
                        {formatMoney(quote.advance_required, { locale })}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#4A413B]">
                      <span>{locale === "bn" ? "পণ্য হাতে পেয়ে বাকি" : "Cash on Delivery due"}</span>
                      <span className="font-semibold tabular-nums">
                        {formatMoney(quote.cod_due, { locale })}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitCheckout.isPending}
              >
                {submitCheckout.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                {locale === "bn" ? "অর্ডার নিশ্চিত করুন" : "Place Order"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
