"use client";

import { useLocale } from "@iona/auth";
import { Button } from "@iona/ui";
import { ArrowRight, PackageSearch } from "lucide-react";
import Link from "next/link";

export function HeroSection() {
  const { locale } = useLocale();

  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-[#E7E0D6] bg-[#2D1A1E]">
        <div className="relative min-h-[420px] w-full sm:min-h-[480px] lg:aspect-[16/8] lg:max-h-[600px]">
          <img
            src="/images/hero-editorial.jpg"
            alt={
              locale === "bn"
                ? "আয়না — বোরকা, কাচের চুড়ি ও হাতের কাজের ক্রাফট"
                : "Iona — Modest borka, glass bangles and artisan crafts"
            }
            className="h-full w-full object-cover object-center"
          />
          {/* Left-side warm directional scrim solely for crisp editorial text readability */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#1F1417]/85 via-[#2B171D]/55 to-transparent"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#1F1417]/50 via-transparent to-transparent sm:hidden"
            aria-hidden="true"
          />

          <div className="absolute inset-0 flex items-center">
            <div className="max-w-xl px-6 py-10 sm:px-10 lg:px-14">
              <p className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-[#EBD7AF]">
                <span className="h-px w-6 bg-[#B68D40]" aria-hidden="true" />
                {locale === "bn" ? "নেত্রকোনার নিজস্ব বুটিক সংগ্রহ" : "Curated from Netrokona"}
              </p>

              <h1 className="font-serif text-3xl font-semibold leading-[1.22] text-[#FAF8F5] sm:text-4xl lg:text-5xl">
                {locale === "bn"
                  ? "শালীন আভিজাত্যে হাতে বাছাইকৃত বোরকা, চুড়ি ও ক্রাফট"
                  : "Graceful modest borka, glass bangles & handcrafted accents"}
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#EFEAE2]/90 sm:text-[15px]">
                {locale === "bn"
                  ? "নরম ফেব্রিকের আরামদায়ক বোরকা, রঙিন কাচের চুড়ি এবং যত্নে তৈরি কারুশিল্প—সরাসরি আপনার দোরগোড়ায় সারা বাংলাদেশে।"
                  : "Breathable everyday borka, delicate glass bangles, and thoughtful handmade pieces delivered safely across Bangladesh."}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="bg-[#5B2333] text-white hover:bg-[#461A26]">
                  <Link href="/products">
                    <span>{locale === "bn" ? "সংগ্রহ দেখুন" : "Explore Collection"}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-[#EBD7AF]/60 bg-[#1F1417]/30 text-[#FAF8F5] backdrop-blur-sm hover:bg-[#FAF8F5]/15 hover:text-white"
                >
                  <Link href="/track">
                    <PackageSearch className="size-4" />
                    <span>{locale === "bn" ? "অর্ডার ট্র্যাক" : "Track Order"}</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
