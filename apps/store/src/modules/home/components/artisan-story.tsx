"use client";

import { useLocale } from "@iona/auth";
import { Button } from "@iona/ui";
import Link from "next/link";

export function ArtisanStory() {
  const { locale } = useLocale();

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid items-center gap-8 overflow-hidden rounded-2xl border border-[#E7E0D6] bg-[#F4EFE8] md:grid-cols-2 lg:gap-12">
        <div className="order-2 p-6 sm:p-10 md:order-1 lg:p-14">
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-[#8C5A16]">
            <span className="h-px w-5 bg-[#B68D40]" aria-hidden="true" />
            {locale === "bn" ? "আমাদের গল্প · নেত্রকোনা" : "Our Story · Netrokona"}
          </p>
          <h2 className="font-serif text-2xl font-semibold leading-snug text-[#1F1A17] sm:text-3xl">
            {locale === "bn"
              ? "সাধারণ সৌন্দর্যের ভেতরেই শালীন আভিজাত্য"
              : "Quiet modesty, crafted with everyday care"}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#4A413B]">
            {locale === "bn"
              ? "আয়না শুরু হয়েছে নেত্রকোনায় একটি ছোট্ট উদ্যোগ হিসেবে—যেখানে আরামদায়ক বোরকা, উৎসবের কাচের চুড়ি এবং স্থানীয় কারিগরদের তৈরি ক্রাফট একসাথে পাওয়া যায়। প্রতিটি অর্ডার আমরা নিজেরা প্যাক করি এবং বিকাশ যাচাইয়ের ক্ষেত্রে প্রয়োজনে সরাসরি ফোন করে নিশ্চিত করি।"
              : "Iona began as a small boutique in Netrokona, bringing together breathable modest wear, festive glass bangles, and thoughtfully chosen crafts. We pack every parcel ourselves and personally verify bKash orders with care."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/about">
                {locale === "bn" ? "আমাদের সম্পর্কে জানুন" : "Read Our Story"}
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/delivery-policy">
                {locale === "bn" ? "ডেলিভারি তথ্য" : "Delivery Info"}
              </Link>
            </Button>
          </div>
        </div>

        <div className="order-1 grid grid-cols-2 gap-3 p-4 md:order-2 md:p-6">
          <div className="overflow-hidden rounded-xl border border-[#E7E0D6]">
            <img
              src="/images/cat-churi.jpg"
              alt={locale === "bn" ? "কাচের চুড়ি" : "Glass bangles"}
              className="aspect-square h-full w-full object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-xl border border-[#E7E0D6] md:translate-y-4">
            <img
              src="/images/cat-craft.jpg"
              alt={locale === "bn" ? "হাতের কাজের ক্রাফট" : "Artisan craft"}
              className="aspect-square h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
