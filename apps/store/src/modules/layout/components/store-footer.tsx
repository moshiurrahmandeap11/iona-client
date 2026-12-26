"use client";

import { useLocale } from "@iona/auth";
import { BrandLogo, Separator } from "@iona/ui";
import { formatBdPhone, toTelHref } from "@iona/utils";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { usePublicSettings } from "@/lib/public-settings";

export function StoreFooter() {
  const { locale } = useLocale();
  const { data: settings } = usePublicSettings();

  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-16 border-t border-[#E7E0D6] bg-[#F4EFE8] pb-20 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Netrokona Origin */}
          <div className="space-y-4">
            <Link href="/" className="inline-block" aria-label="Iona Home">
              <BrandLogo locale={locale} showSublabel size="lg" emblemId="iona-footer-logo-slot" />
            </Link>
            <p className="text-sm leading-relaxed text-[#6F655E]">
              {locale === "bn"
                ? "নেত্রকোনা থেকে হাতে বাছাইকৃত মার্জিত বোরকা, রঙিন কাচের চুড়ি ও কারুশিল্প পণ্য সারা বাংলাদেশে পৌঁছে দিচ্ছি।"
                : "Thoughtfully curated modest borka, glass bangles, and artisan crafts dispatched across Bangladesh from Netrokona."}
            </p>
            <div className="space-y-2 text-xs text-[#4A413B]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#5B2333]" />
                <span>{settings?.address || "নেত্রকোনা সদর, নেত্রকোনা, বাংলাদেশ"}</span>
              </p>
              {settings?.phone ? (
                <a
                  href={toTelHref(settings.phone)}
                  className="flex items-center gap-2 hover:text-[#5B2333]"
                >
                  <Phone className="size-3.5 shrink-0 text-[#5B2333]" />
                  <span className="tabular-nums">{formatBdPhone(settings.phone)}</span>
                </a>
              ) : null}
              {settings?.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2 hover:text-[#5B2333]"
                >
                  <Mail className="size-3.5 shrink-0 text-[#5B2333]" />
                  <span>{settings.email}</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* Shop links */}
          <div>
            <h3 className="mb-4 font-serif text-base font-semibold text-[#1F1A17]">
              {locale === "bn" ? "কেনাকাটা" : "Shop"}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6F655E]">
              <li>
                <Link href="/products" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "সব পণ্য" : "All Products"}
                </Link>
              </li>
              <li>
                <Link href="/categories/borka" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "বোরকা সংগ্রহ" : "Borka Collection"}
                </Link>
              </li>
              <li>
                <Link href="/categories/churi" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "কাচের চুড়ি" : "Glass Bangles"}
                </Link>
              </li>
              <li>
                <Link href="/categories/craft" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "হাতের কাজের ক্রাফট" : "Artisan Crafts"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer service */}
          <div>
            <h3 className="mb-4 font-serif text-base font-semibold text-[#1F1A17]">
              {locale === "bn" ? "গ্রাহক সেবা" : "Customer Care"}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6F655E]">
              <li>
                <Link href="/track" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "অর্ডার ট্র্যাক করুন" : "Track Your Order"}
                </Link>
              </li>
              <li>
                <Link href="/support" className="inline-flex items-center gap-1.5 hover:text-[#5B2333]">
                  <MessageCircle className="size-3.5" />
                  {locale === "bn" ? "লাইভ সাপোর্ট" : "Live Support"}
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "সাইজ গাইড" : "Size Guide"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "যোগাযোগ করুন" : "Contact Us"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Social */}
          <div>
            <h3 className="mb-4 font-serif text-base font-semibold text-[#1F1A17]">
              {locale === "bn" ? "তথ্য ও নীতিমালা" : "Information"}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6F655E]">
              <li>
                <Link href="/delivery-policy" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "ডেলিভারি নীতিমালা" : "Delivery Policy"}
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "রিটার্ন ও এক্সচেঞ্জ" : "Return & Exchange"}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#5B2333]">
                  {locale === "bn" ? "আমাদের গল্প" : "About Iona"}
                </Link>
              </li>
            </ul>

            {settings?.social &&
            (settings.social.facebook ||
              settings.social.instagram ||
              settings.social.whatsapp ||
              settings.social.youtube) ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {settings.social.facebook ? (
                  <a
                    href={settings.social.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-[#D6CCB9] bg-white px-2.5 py-1 text-xs text-[#4A413B] hover:border-[#5B2333] hover:text-[#5B2333]"
                  >
                    Facebook
                  </a>
                ) : null}
                {settings.social.instagram ? (
                  <a
                    href={settings.social.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-[#D6CCB9] bg-white px-2.5 py-1 text-xs text-[#4A413B] hover:border-[#5B2333] hover:text-[#5B2333]"
                  >
                    Instagram
                  </a>
                ) : null}
                {settings.social.whatsapp ? (
                  <a
                    href={settings.social.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-[#D6CCB9] bg-white px-2.5 py-1 text-xs text-[#4A413B] hover:border-[#5B2333] hover:text-[#5B2333]"
                  >
                    WhatsApp
                  </a>
                ) : null}
                {settings.social.youtube ? (
                  <a
                    href={settings.social.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-[#D6CCB9] bg-white px-2.5 py-1 text-xs text-[#4A413B] hover:border-[#5B2333] hover:text-[#5B2333]"
                  >
                    YouTube
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <Separator className="my-8 bg-[#D6CCB9]/70" />

        <div className="flex flex-col items-center justify-between gap-2 text-xs text-[#6F655E] sm:flex-row">
          <p>
            © {year} {locale === "bn" ? "আয়না (Iona)" : "Iona"}.{" "}
            {locale === "bn" ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
          </p>
          <p>
            {locale === "bn"
              ? "বিকাশ পার্সোনাল অগ্রিম + ক্যাশ অন ডেলিভারি"
              : "bKash Personal advance + Cash on Delivery"}
          </p>
        </div>
      </div>
    </footer>
  );
}
