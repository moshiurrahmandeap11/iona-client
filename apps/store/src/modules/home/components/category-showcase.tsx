"use client";

import { useLocale } from "@iona/auth";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCategoriesTree } from "@/lib/categories";

interface ShowcaseItem {
  key: string;
  matchKeywords: string[];
  fallbackSlug: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  image: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    key: "borka",
    matchKeywords: ["borka", "abaya", "বোরকা", "আবায়া"],
    fallbackSlug: "borka",
    titleBn: "বোরকা ও আবায়া",
    titleEn: "Borka & Abaya",
    descBn: "দুবাই চেরি, নিদা ও আরামদায়ক প্রিমিয়াম ফেব্রিক",
    descEn: "Breathable Dubai cherry, Nida & modest silhouettes",
    image: "/images/cat-borka.jpg",
  },
  {
    key: "churi",
    matchKeywords: ["churi", "bangle", "চুড়ি", "কাচের"],
    fallbackSlug: "churi",
    titleBn: "কাচের চুড়ি",
    titleEn: "Glass Bangles",
    descBn: "রেশমি, মখমল ও উৎসবের জন্য বাহারি চুড়ির সেট",
    descEn: "Velvet, resham & festive glass bangle sets",
    image: "/images/cat-churi.jpg",
  },
  {
    key: "sharee",
    matchKeywords: ["sharee", "saree", "শাড়ি", "jamdani", "katan"],
    fallbackSlug: "sharee",
    titleBn: "শাড়ি কালেকশন",
    titleEn: "Sharee Collection",
    descBn: "জামদানি, কাতান, মসলিন ও টিস্যু শাড়ির অভিজাত সম্ভার",
    descEn: "Jamdani, Katan, Muslin & tissue silk drapes",
    image: "/images/cat-sharee.jpg",
  },
  {
    key: "craft",
    matchKeywords: ["craft", "hand", "ক্রাফট", "কারুশিল্প"],
    fallbackSlug: "craft",
    titleBn: "হাতের কাজের ক্রাফট",
    titleEn: "Artisan Crafts",
    descBn: "উপহার ও ঘরের সাজের জন্য নান্দনিক হস্তশিল্প",
    descEn: "Handmade keepsakes, gifts & home accents",
    image: "/images/cat-craft.jpg",
  },
];

export function CategoryShowcase() {
  const { locale } = useLocale();
  const { data: liveCategories = [] } = useCategoriesTree();

  const resolveHref = (item: ShowcaseItem) => {
    const found = liveCategories.find((cat) => {
      const hay = `${cat.slug} ${cat.name} ${cat.name_bn}`.toLowerCase();
      return item.matchKeywords.some((kw) => hay.includes(kw));
    });
    return `/categories/${found?.slug ?? item.fallbackSlug}`;
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-3">
          {/* Exact landing slot for the two real 3D bangles flying from the hero on scroll */}
          <span
            id="iona-category-bangle-slot"
            className="mt-0.5 inline-block size-9 shrink-0 rounded-xl sm:mt-0 sm:size-11"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
              {locale === "bn" ? "ক্যাটাগরি অনুযায়ী ঘুরে দেখুন" : "Shop by Category"}
            </h2>
            <p className="mt-1 text-sm text-[#6F655E]">
              {locale === "bn"
                ? "প্রতিটি বিভাগে যত্নে নির্বাচিত ও সীমিত সংস্করণের সংগ্রহ"
                : "Thoughtfully curated essentials across our signature collections"}
            </p>
          </div>
        </div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B2333] hover:underline"
        >
          <span>{locale === "bn" ? "সব পণ্য দেখুন" : "View All Products"}</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {SHOWCASE_ITEMS.map((item) => (
          <Link
            key={item.key}
            href={resolveHref(item)}
            className="group overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white transition-all duration-300 hover:border-[#D6CCB9] hover:shadow-[0_12px_28px_rgba(31,26,23,0.07)]"
          >
            <div className="aspect-square w-full overflow-hidden bg-[#F4EFE8]">
              <img
                src={item.image}
                alt={locale === "bn" ? item.titleBn : item.titleEn}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#1F1A17] group-hover:text-[#5B2333]">
                  {locale === "bn" ? item.titleBn : item.titleEn}
                </h3>
                <p className="mt-0.5 text-xs text-[#6F655E]">
                  {locale === "bn" ? item.descBn : item.descEn}
                </p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#E7E0D6] bg-[#FAF8F5] text-[#5B2333] transition-colors group-hover:border-[#5B2333] group-hover:bg-[#5B2333] group-hover:text-white">
                <ArrowRight className="size-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
