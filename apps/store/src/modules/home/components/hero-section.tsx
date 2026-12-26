"use client";

import { useLocale } from "@iona/auth";
import { Button } from "@iona/ui";
import { cn } from "@iona/utils";
import { ArrowRight, Layers, MoveHorizontal, PackageSearch } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HERO_ATELIER_PRESETS } from "./hero-3d/presets";

const Iona3DCanvas = dynamic(
  () => import("./hero-3d/iona-3d-canvas").then((mod) => mod.Iona3DCanvas),
  { ssr: false },
);

export function HeroSection() {
  const { locale } = useLocale();
  const sectionRef = useRef<HTMLElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const activePreset = HERO_ATELIER_PRESETS[activeIndex] ?? HERO_ATELIER_PRESETS[0]!;

  // Smooth passive scroll-driven camera glide through the bangle stack
  useEffect(() => {
    let ticking = false;
    const updateScroll = () => {
      ticking = false;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(rect.height * 0.95, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      setScrollProgress(scrolled / total);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    };
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#E7E0D6] bg-gradient-to-br from-[#FAF8F5] via-[#F6F0E7] to-[#EDE3D4] shadow-[0_12px_36px_rgba(31,26,23,0.06)]">
        {/* Subtle warm ambient linen glow behind the 3D atelier */}
        <div
          className="pointer-events-none absolute -top-24 right-[8%] h-80 w-80 rounded-full bg-[#B68D40]/12 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-[36%] h-72 w-72 rounded-full bg-[#5B2333]/8 blur-3xl"
          aria-hidden="true"
        />

        {/* Mobile stacks cleanly: dedicated top 3D stage + bottom editorial copy.
            Desktop overlays crisp left-aligned copy with zero overlap on the right 3D atelier. */}
        <div className="relative flex flex-col sm:block sm:min-h-[560px] lg:h-[600px]">
          {/* Live 3D Stage */}
          <div className="relative h-[270px] w-full sm:absolute sm:inset-0 sm:h-full">
            <img
              src="/images/hero-editorial.jpg"
              alt={
                locale === "bn"
                  ? "আয়না — শাড়ি, কাচের চুড়ি ও বোরকা সংগ্রহ"
                  : "Iona — Sharee, glass bangles and modest fashion"
              }
              className={cn(
                "pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700",
                canvasReady && !useFallback ? "opacity-0" : "opacity-25",
              )}
            />

            {!useFallback ? (
              <div
                className={cn(
                  "absolute inset-0 transition-opacity duration-700",
                  canvasReady ? "opacity-100" : "opacity-0",
                )}
              >
                <Iona3DCanvas
                  preset={activePreset}
                  exploded={exploded}
                  scrollProgress={scrollProgress}
                  onReady={() => setCanvasReady(true)}
                  onFallback={() => setUseFallback(true)}
                />
              </div>
            ) : null}

            {/* Desktop left-side soft warm linen fade (razor-sharp headline contrast, vibrant right 3D) */}
            <div
              className="pointer-events-none hidden bg-gradient-to-r from-[#FAF8F5] via-[#FAF8F5]/88 to-transparent sm:absolute sm:inset-y-0 sm:left-0 sm:block sm:w-[49%] lg:w-[47%]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none hidden bg-gradient-to-t from-[#FAF8F5]/92 via-[#FAF8F5]/45 to-transparent sm:absolute sm:inset-x-0 sm:bottom-0 sm:block sm:h-28"
              aria-hidden="true"
            />
            {/* Mobile bottom feather blend */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#F7F2EA] to-transparent sm:hidden"
              aria-hidden="true"
            />
          </div>

          {/* Editorial Content Overlay */}
          <div className="pointer-events-none relative z-10 flex flex-col justify-between p-5 pt-2 sm:h-full sm:p-8 lg:p-12">
            {/* Top/Center Copy */}
            <div className="max-w-md sm:my-auto sm:max-w-[360px] lg:max-w-[430px]">
              <p className="mb-2.5 inline-flex items-center gap-2 text-xs font-medium text-[#8C6A2A] sm:mb-3">
                <span className="h-px w-6 bg-[#B68D40]" aria-hidden="true" />
                {locale === "bn"
                  ? "নেত্রকোনার ৩ডি অ্যাটেলিয়ার সংগ্রহ"
                  : "Iona 3D Atelier · Netrokona"}
              </p>

              <h1 className="font-serif text-[28px] font-semibold leading-[1.18] text-[#1F1A17] sm:text-4xl lg:text-[44px]">
                {locale === "bn"
                  ? "সিল্ক শাড়ি ও কাচের চুড়ির জীবন্ত আভিজাত্য"
                  : "Sharee silk & glass bangles, sculpted in motion"}
              </h1>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#4A413B] sm:text-[15px]">
                {locale === "bn"
                  ? "ঘুরিয়ে দেখুন, খুলে দেখুন প্রতিটি স্তর — আর পছন্দ করুন আপনার উৎসবের শাড়ি ও চুড়ির সেট।"
                  : "Drag to rotate, unfold every ring layer, and switch weaves live across our curated silk sharee & churi sets."}
              </p>

              <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6">
                <Button
                  asChild
                  size="lg"
                  className="bg-[#5B2333] text-white shadow-[0_6px_18px_rgba(91,35,51,0.22)] hover:bg-[#461A26]"
                >
                  <Link href={activePreset.href}>
                    <span>
                      {locale === "bn"
                        ? `${activePreset.labelBn} দেখুন`
                        : `Explore ${activePreset.labelEn}`}
                    </span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-[#D6CCB9] bg-white/85 text-[#1F1A17] backdrop-blur-sm hover:border-[#5B2333] hover:bg-white hover:text-[#5B2333]"
                >
                  <Link href="/track">
                    <PackageSearch className="size-4" />
                    <span>{locale === "bn" ? "অর্ডার ট্র্যাক" : "Track Order"}</span>
                  </Link>
                </Button>
              </div>
            </div>

            {/* Bottom Interactive Bar: Controls + 4-Set Switcher Strip */}
            <div className="pointer-events-auto mt-5 flex flex-col gap-3 sm:mt-0 lg:flex-row lg:items-end lg:justify-between">
              {/* Left: Exploded Toggle + Drag Hint */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExploded((prev) => !prev)}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-all",
                    exploded
                      ? "border-[#5B2333] bg-[#5B2333] text-white shadow-sm"
                      : "border-[#D6CCB9] bg-white/90 text-[#1F1A17] backdrop-blur-md hover:border-[#5B2333] hover:text-[#5B2333]",
                  )}
                >
                  <Layers className="size-3.5" />
                  <span>
                    {exploded
                      ? locale === "bn"
                        ? "একসাথে দেখুন"
                        : "Assemble stack"
                      : locale === "bn"
                        ? "খুলে দেখুন"
                        : "Take apart"}
                  </span>
                </button>

                {!useFallback ? (
                  <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/75 px-3 text-[11px] font-medium text-[#6F655E] backdrop-blur-sm">
                    <MoveHorizontal className="size-3.5 text-[#B68D40]" />
                    <span>{locale === "bn" ? "ঘুরিয়ে দেখুন" : "Drag to rotate"}</span>
                  </span>
                ) : null}
              </div>

              {/* Right: 4-Set Live 3D Switcher Strip */}
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 lg:justify-end">
                {HERO_ATELIER_PRESETS.map((item, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        "group flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left backdrop-blur-md transition-all",
                        active
                          ? "border-[#5B2333] bg-white shadow-[0_6px_18px_rgba(91,35,51,0.12)]"
                          : "border-[#E7E0D6] bg-white/78 hover:border-[#B68D40]/70 hover:bg-white/95",
                      )}
                    >
                      <span
                        className="relative flex size-7 shrink-0 items-center justify-center rounded-full border border-white shadow-inner"
                        style={{ backgroundColor: item.swatchSilk }}
                      >
                        <span
                          className="size-3 rounded-full border border-white/80"
                          style={{ backgroundColor: item.swatchAccent }}
                        />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block text-[11px] font-semibold leading-tight whitespace-nowrap",
                            active ? "text-[#5B2333]" : "text-[#1F1A17]",
                          )}
                        >
                          {locale === "bn" ? item.labelBn : item.labelEn}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-[#6F655E] tabular-nums whitespace-nowrap">
                          {locale === "bn" ? item.priceBn : item.priceEn}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
