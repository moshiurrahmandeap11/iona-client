"use client";

import { useLocale } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@iona/ui";
import { formatBdPhone, formatMoney, pickLang, toTelHref } from "@iona/utils";
import { Mail, MapPin, MessageCircle, Phone, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { usePublicSettings } from "@/lib/public-settings";
import { useShippingZones } from "@/modules/checkout";
import { SizeGuideContent } from "@/modules/product-detail";

export function DeliveryPolicyView() {
  const { locale } = useLocale();
  const { data: zones = [], isLoading } = useShippingZones();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:py-14">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "ডেলিভারি নীতিমালা ও চার্জ" : "Delivery Policy & Charges"}
        </h1>
        <p className="mt-2 text-sm text-[#6F655E]">
          {locale === "bn"
            ? "আমাদের সব পণ্য নেত্রকোনা থেকে যত্নসহকারে প্যাক করে সারা বাংলাদেশে পাঠানো হয়।"
            : "Every order is packed carefully and dispatched nationwide from Netrokona, Bangladesh."}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-lg">
            <Truck className="size-5 text-[#5B2333]" />
            <span>{locale === "bn" ? "এলাকাভিত্তিক ডেলিভারি চার্জ ও সময়" : "Live Shipping Zones & Rates"}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : zones.length === 0 ? (
            <p className="text-sm text-[#6F655E]">
              {locale === "bn"
                ? "ডেলিভারি জোন লোড হচ্ছে বা বর্তমানে কোনো জোন পাওয়া যায়নি।"
                : "No shipping zones are currently listed."}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{locale === "bn" ? "ডেলিভারি জোন" : "Zone"}</TableHead>
                  <TableHead>{locale === "bn" ? "সম্ভাব্য সময়" : "Estimated Delivery"}</TableHead>
                  <TableHead className="text-right">{locale === "bn" ? "চার্জ" : "Charge"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {zones.map((zone) => (
                  <TableRow key={zone.id}>
                    <TableCell className="font-medium text-[#1F1A17]">
                      {pickLang(zone.name, zone.name_bn, locale)}
                    </TableCell>
                    <TableCell className="text-[#6F655E]">
                      {pickLang(zone.estimated_days, zone.estimated_days_bn, locale)}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums text-[#5B2333]">
                      {formatMoney(zone.charge, { locale })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6 text-sm leading-relaxed text-[#4A413B]">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#5B2333]" />
            <div>
              <h2 className="font-serif text-base font-semibold text-[#1F1A17]">
                {locale === "bn" ? "বিকাশ অগ্রিম ডেলিভারি চার্জ" : "Mandatory Delivery Charge Advance"}
              </h2>
              <p className="mt-1">
                {locale === "bn"
                  ? "ক্যাশ অন ডেলিভারি (COD) অর্ডার কনফার্ম করার জন্য শুধুমাত্র ডেলিভারি চার্জ বিকাশ পার্সোনাল নম্বরে অগ্রিম Send Money করতে হয়। বাকি টাকা পণ্য হাতে পেয়ে ডেলিভারি ম্যানের কাছে পরিশোধ করবেন।"
                  : "To confirm Cash on Delivery orders, only the delivery charge is paid upfront via bKash Personal Send Money. The remaining product balance is paid in cash on delivery."}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#6F655E]">
            {locale === "bn"
              ? "বিকাশ TrxID যাচাইয়ে কোনো সমস্যা হলে আমাদের প্রতিনিধি সরাসরি ফোন করে যোগাযোগ করবেন। আপনার অর্ডার স্বয়ংক্রিয়ভাবে বাতিল হবে না।"
              : "If we need to double-check a TrxID, our team will call you directly. Orders are never auto-cancelled."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function ReturnPolicyView() {
  const { locale } = useLocale();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-[#F5ECEF] text-[#5B2333]">
          <RefreshCw className="size-5" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "রিটার্ন ও এক্সচেঞ্জ নীতিমালা" : "Return & Exchange Policy"}
        </h1>
      </div>

      <Card>
        <CardContent className="space-y-5 p-6 text-sm leading-relaxed text-[#4A413B]">
          <section>
            <h2 className="font-serif text-lg font-semibold text-[#1F1A17]">
              {locale === "bn" ? "ডেলিভারি ম্যানের সামনে চেক করুন" : "Inspect Upon Delivery"}
            </h2>
            <p className="mt-1.5">
              {locale === "bn"
                ? "পণ্য হাতে পাওয়ার সময় ডেলিভারি ম্যানের সামনেই খুলে দেখে নিন। কোনো ত্রুটি, ভুল সাইজ বা ভাঙা কাচের চুড়ি থাকলে তাৎক্ষণিকভাবে আমাদের জানান।"
                : "Please inspect your parcel in front of the delivery rider. If you spot a defect, wrong size, or damaged glass bangle, report it right away."}
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-semibold text-[#1F1A17]">
              {locale === "bn" ? "এক্সচেঞ্জের শর্তাবলি" : "Exchange Eligibility"}
            </h2>
            <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
              <li>
                {locale === "bn"
                  ? "পণ্য গ্রহণের ৩ দিনের মধ্যে এক্সচেঞ্জের অনুরোধ করতে হবে।"
                  : "Request an exchange within 3 days of receiving your order."}
              </li>
              <li>
                {locale === "bn"
                  ? "পণ্য অব্যবহৃত, অক্ষত ও মূল প্যাকেজিংসহ থাকতে হবে।"
                  : "Items must remain unused, unwashed, and in original packaging."}
              </li>
              <li>
                {locale === "bn"
                  ? "আমাদের ভুল বা ত্রুটির কারণে এক্সচেঞ্জ হলে ডেলিভারি চার্জ আমরাই বহন করবো।"
                  : "If the issue is on our side, we cover the return & re-delivery cost."}
              </li>
            </ul>
          </section>

          <Button asChild variant="outline">
            <Link href="/support">
              <MessageCircle className="size-4" />
              <span>{locale === "bn" ? "সাপোর্ট টিমে যোগাযোগ করুন" : "Contact Support"}</span>
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function SizeGuidePageView() {
  const { locale } = useLocale();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:py-14">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "সাইজ গাইড" : "Size Guide"}
        </h1>
        <p className="mt-2 text-sm text-[#6F655E]">
          {locale === "bn"
            ? "বোরকা এবং কাচের চুড়ির সঠিক সাইজ নিশ্চিত করে নিশ্চিন্তে অর্ডার করুন।"
            : "Measure accurately before ordering your borka or glass bangles."}
        </p>
      </div>
      <Card>
        <CardContent className="p-6">
          <SizeGuideContent />
        </CardContent>
      </Card>
    </div>
  );
}

export function AboutView() {
  const { locale } = useLocale();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:py-14">
      <div className="space-y-3">
        <p className="text-xs font-medium text-[#8C5A16]">
          {locale === "bn" ? "আমাদের গল্প · নেত্রকোনা" : "Our Story · Netrokona"}
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#1F1A17] sm:text-4xl">
          {locale === "bn"
            ? "আয়না — শালীনতা ও হস্তশিল্পের মেলবন্ধন"
            : "Iona — Modesty Meets Handcrafted Care"}
        </h1>
        <p className="text-sm leading-relaxed text-[#4A413B]">
          {locale === "bn"
            ? "নেত্রকোনা থেকে পরিচালিত আয়না একটি বিশ্বস্ত অনলাইন বুটিক, যেখানে আরামদায়ক বোরকা, বাহারি কাচের চুড়ি এবং স্থানীয় কারুশিল্প পণ্য একসাথে পাওয়া যায়।"
            : "Based in Netrokona, Iona is a modest-luxury Bangladeshi boutique offering breathable borkas, vibrant glass bangles, and thoughtfully chosen artisan crafts."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-[#E7E0D6]">
          <img src="/images/cat-borka.jpg" alt="Borka" className="aspect-square w-full object-cover" />
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#E7E0D6]">
          <img src="/images/cat-churi.jpg" alt="Churi" className="aspect-square w-full object-cover" />
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#E7E0D6]">
          <img src="/images/cat-craft.jpg" alt="Craft" className="aspect-square w-full object-cover" />
        </div>
      </div>

      <Card>
        <CardContent className="space-y-3 p-6 text-sm leading-relaxed text-[#4A413B]">
          <p>
            {locale === "bn"
              ? "আমরা বিশ্বাস করি শালীন পোশাক হতে হবে আরামদায়ক, টেকসই ও সাদামাটা আভিজাত্যে পূর্ণ। প্রতিটি কাপড়, চুড়ির রং ও ক্রাফট আমরা হাতে বাছাই করি এবং নিরাপদ প্যাকেজিংয়ে সারা দেশে পৌঁছে দিই।"
              : "Every item in our collection is individually inspected before dispatch. Whether you are ordering from Netrokona, Dhaka, Chattogram, or anywhere in Bangladesh, we handle every parcel personally."}
          </p>
          <Button asChild>
            <Link href="/products">{locale === "bn" ? "সংগ্রহ দেখুন" : "Browse Collection"}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function ContactView() {
  const { locale } = useLocale();
  const { data: settings } = usePublicSettings();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:py-14">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "যোগাযোগ করুন" : "Contact Us"}
        </h1>
        <p className="mt-2 text-sm text-[#6F655E]">
          {locale === "bn"
            ? "যেকোনো প্রশ্ন, অর্ডার সহায়তা বা সাইজ পরামর্শের জন্য আমাদের সাথে যোগাযোগ করুন।"
            : "Reach out for order inquiries, sizing guidance, or bKash payment help."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="space-y-2 p-5">
            <MapPin className="size-5 text-[#5B2333]" />
            <h2 className="font-serif text-base font-semibold text-[#1F1A17]">
              {locale === "bn" ? "ঠিকানা" : "Location"}
            </h2>
            <p className="text-xs leading-relaxed text-[#6F655E]">
              {settings?.address || "নেত্রকোনা সদর, নেত্রকোনা, বাংলাদেশ"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-5">
            <Phone className="size-5 text-[#5B2333]" />
            <h2 className="font-serif text-base font-semibold text-[#1F1A17]">
              {locale === "bn" ? "ফোন" : "Phone"}
            </h2>
            {settings?.phone ? (
              <a
                href={toTelHref(settings.phone)}
                className="block text-sm font-medium tabular-nums text-[#5B2333] hover:underline"
              >
                {formatBdPhone(settings.phone)}
              </a>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-5">
            <Mail className="size-5 text-[#5B2333]" />
            <h2 className="font-serif text-base font-semibold text-[#1F1A17]">
              {locale === "bn" ? "ইমেইল" : "Email"}
            </h2>
            {settings?.email ? (
              <a
                href={`mailto:${settings.email}`}
                className="block break-all text-sm font-medium text-[#5B2333] hover:underline"
              >
                {settings.email}
              </a>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card className="border-[#E7E0D6] bg-[#F4EFE8]">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#1F1A17]">
              {locale === "bn" ? "তাৎক্ষণিক সাহায্য দরকার?" : "Need an immediate reply?"}
            </h2>
            <p className="mt-1 text-sm text-[#6F655E]">
              {locale === "bn"
                ? "লাইভ সাপোর্ট চ্যাটে সরাসরি আমাদের টিমের সাথে কথা বলুন।"
                : "Start a live support chat thread directly with our team."}
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/support">
              <MessageCircle className="size-4" />
              <span>{locale === "bn" ? "লাইভ সাপোর্ট শুরু করুন" : "Open Live Support"}</span>
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
