"use client";

import { useLocale } from "@iona/auth";
import { ShieldCheck, Sparkles, Truck } from "lucide-react";

export function TrustStrip() {
  const { locale } = useLocale();

  const pillars = [
    {
      icon: Truck,
      titleBn: "নেত্রকোনা থেকে সারা দেশে ডেলিভারি",
      titleEn: "Nationwide Delivery from Netrokona",
      descBn: "যত্নসহকারে প্যাকেজিং করে বাংলাদেশের প্রতিটি জেলায় দ্রুত কুরিয়ারে পাঠানো হয়।",
      descEn: "Carefully packed and dispatched reliably to every district across Bangladesh.",
    },
    {
      icon: Sparkles,
      titleBn: "হাতে বাছাইকৃত পণ্য",
      titleEn: "Hand-Picked Quality",
      descBn: "প্রতিটি বোরকা, চুড়ি ও ক্রাফট পাঠানোর আগে নিজে যাচাই করে নিখুঁতভাবে তৈরি করা হয়।",
      descEn: "Every fabric, bangle set, and craft piece is inspected individually before packing.",
    },
    {
      icon: ShieldCheck,
      titleBn: "নিরাপদ বিকাশ অগ্রিম + COD",
      titleEn: "Safe bKash Advance + COD",
      descBn: "শুধু ডেলিভারি চার্জ বিকাশে অগ্রিম দিয়ে বাকি টাকা পণ্য হাতে পেয়ে পরিশোধ করুন।",
      descEn: "Confirm easily with a small bKash delivery advance and pay the rest on delivery.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-4 rounded-2xl border border-[#E7E0D6] bg-white p-6 sm:grid-cols-3 sm:gap-6 sm:p-8">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.titleEn} className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F5ECEF] text-[#5B2333]">
                <Icon className="size-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-[#1F1A17]">
                  {locale === "bn" ? item.titleBn : item.titleEn}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6F655E]">
                  {locale === "bn" ? item.descBn : item.descEn}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
