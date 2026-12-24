"use client";

import {
  type PublicTrackingResponse,
  getErrorMessage,
  publicTrackOrder,
} from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CopyButton,
  Input,
  Label,
  Separator,
  StatusBadge,
  toast,
} from "@iona/ui";
import { formatDateTime, formatMoney, getTrackingMessage, isValidBdPhone, maskPhone, normalizeBdPhone } from "@iona/utils";
import {
  ExternalLink,
  Loader2,
  MapPin,
  PackageSearch,
  Phone,
  Truck,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

export function TrackingView() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<PublicTrackingResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialOrder) setOrderNumber(initialOrder);
  }, [initialOrder]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanedOrder = orderNumber.trim();
    if (!cleanedOrder) {
      setErrorMsg(locale === "bn" ? "অর্ডার নম্বর লিখুন।" : "Please enter your order number.");
      return;
    }
    if (!isValidBdPhone(phone)) {
      setErrorMsg(
        locale === "bn"
          ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।"
          : "Enter a valid Bangladeshi phone number (017XXXXXXXX).",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await publicTrackOrder({
        body: {
          order_number: cleanedOrder,
          phone: normalizeBdPhone(phone),
        },
        throwOnError: true,
      });
      setResult(data);
    } catch (err) {
      const msg = getErrorMessage(err);
      setResult(null);
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-[#F5ECEF] text-[#5B2333]">
          <PackageSearch className="size-6" />
        </div>
        <h1 className="font-serif text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
          {locale === "bn" ? "অর্ডার ট্র্যাক করুন" : "Track Your Order"}
        </h1>
        <p className="mt-1.5 text-sm text-[#6F655E]">
          {locale === "bn"
            ? "আপনার অর্ডার নম্বর এবং অর্ডারে ব্যবহৃত মোবাইল নম্বর উভয়ই দিন।"
            : "Enter both your order number and the mobile number used at checkout."}
        </p>
      </div>

      <Card>
        <CardContent className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="track-order-number">
                {locale === "bn" ? "অর্ডার নম্বর *" : "Order Number *"}
              </Label>
              <Input
                id="track-order-number"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="IONA-2026-..."
                className="font-mono"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="track-phone">
                {locale === "bn" ? "মোবাইল নম্বর *" : "Mobile Number *"}
              </Label>
              <Input
                id="track-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="tabular-nums"
                required
              />
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting} className="h-10">
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {locale === "bn" ? "খুঁজুন" : "Track"}
            </Button>
          </form>

          {errorMsg ? (
            <p className="mt-3 rounded-lg border border-[#EABFC4] bg-[#FBECEE] px-3 py-2 text-xs text-[#9F2A34]">
              {errorMsg}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {result ? (
        <div className="mt-8 space-y-6">
          <Card>
            <CardHeader className="border-b border-[#E7E0D6] bg-[#FAF8F5] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#6F655E]">
                    {locale === "bn" ? "অর্ডার নম্বর" : "Order Number"}
                  </p>
                  <CardTitle className="font-mono text-lg font-bold text-[#1F1A17]">
                    {result.order_number}
                  </CardTitle>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={result.status} domain="order" locale={locale} />
                  <StatusBadge status={result.payment_status} domain="payment" locale={locale} />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5 p-5 sm:p-6">
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div className="flex items-center gap-2 text-[#4A413B]">
                  <Phone className="size-4 text-[#5B2333]" />
                  <span className="tabular-nums">
                    {result.customer_phone_masked || maskPhone(phone)}
                  </span>
                </div>
                {result.district ? (
                  <div className="flex items-center gap-2 text-[#4A413B]">
                    <MapPin className="size-4 text-[#5B2333]" />
                    <span>{result.district}</span>
                  </div>
                ) : null}
              </div>

              <div className="grid gap-3 rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[#6F655E]">{locale === "bn" ? "মোট মূল্য" : "Total"}</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#1F1A17]">
                    {formatMoney(result.total, { locale })}
                  </p>
                </div>
                <div>
                  <p className="text-[#6F655E]">{locale === "bn" ? "পরিশোধিত অগ্রিম" : "Advance Paid"}</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#216E4E]">
                    {formatMoney(result.advance_paid, { locale })}
                  </p>
                </div>
                <div>
                  <p className="text-[#6F655E]">{locale === "bn" ? "ক্যাশ অন ডেলিভারি বাকি" : "COD Due"}</p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#5B2333]">
                    {formatMoney(result.cod_due, { locale })}
                  </p>
                </div>
              </div>

              {result.shipment ? (
                <>
                  <Separator />
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E0D6] bg-white p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F5ECEF] text-[#5B2333]">
                        <Truck className="size-4.5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1F1A17]">
                          {result.shipment.courier_name}
                        </p>
                        {result.shipment.tracking_code ? (
                          <div className="mt-1 flex items-center gap-2 text-xs text-[#6F655E]">
                            <span className="font-mono">{result.shipment.tracking_code}</span>
                            <CopyButton
                              value={result.shipment.tracking_code}
                              label={locale === "bn" ? "কপি" : "Copy"}
                              copiedLabel={locale === "bn" ? "কপি হয়েছে" : "Copied"}
                              className="h-6 px-2 text-[11px]"
                            />
                          </div>
                        ) : null}
                      </div>
                    </div>
                    {result.shipment.tracking_url ? (
                      <Button asChild variant="outline" size="sm">
                        <a href={result.shipment.tracking_url} target="_blank" rel="noreferrer">
                          <span>{locale === "bn" ? "কুরিয়ার ট্র্যাকিং" : "Courier Link"}</span>
                          <ExternalLink className="size-3.5" />
                        </a>
                      </Button>
                    ) : null}
                  </div>
                </>
              ) : null}

              {/* Vertical Timeline */}
              {result.timeline && result.timeline.length > 0 ? (
                <>
                  <Separator />
                  <div>
                    <h3 className="mb-4 font-serif text-base font-semibold text-[#1F1A17]">
                      {locale === "bn" ? "অর্ডারের সর্বশেষ অবস্থা" : "Order Timeline"}
                    </h3>
                    <ol className="relative space-y-5 border-l-2 border-[#E7E0D6] pl-5">
                      {result.timeline.map((event, idx) => (
                        <li key={`${event.occurred_at}-${idx}`} className="relative">
                          <span
                            className={`absolute -left-[27px] top-1 size-3 rounded-full border-2 border-white ${
                              idx === 0 ? "bg-[#5B2333]" : "bg-[#B68D40]"
                            }`}
                            aria-hidden="true"
                          />
                          <div className="space-y-0.5">
                            <p className="text-sm font-medium text-[#1F1A17]">
                              {getTrackingMessage(event, locale)}
                            </p>
                            {event.note ? (
                              <p className="text-xs text-[#6F655E]">{event.note}</p>
                            ) : null}
                            <p className="text-[11px] text-[#8E847C]">
                              {formatDateTime(event.occurred_at, locale)}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
