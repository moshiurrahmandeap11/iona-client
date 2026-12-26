"use client";

import { useLocale } from "@iona/auth";
import { Button } from "@iona/ui";
import { cn } from "@iona/utils";
import { ArrowRight, PackageSearch, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ATELIER_CATEGORIES,
  ATELIER_LOOKS,
  type AtelierCategory,
  type AtelierLook,
} from "./hero-3d/atelier-looks";

const AtelierCanvas = dynamic(
  () => import("./hero-3d/atelier-canvas").then((mod) => mod.AtelierCanvas),
  { ssr: false },
);

export function HeroSection() {
  const { locale } = useLocale();
  const sectionRef = useRef<HTMLElement | null>(null);

  const [activeCategory, setActiveCategory] = useState<AtelierCategory>("sharee");
  const [activeLookId, setActiveLookId] = useState<string>("sharee-plum");
  const [canvasReady, setCanvasReady] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const categoryLooks = useMemo(
    () => ATELIER_LOOKS.filter((l) => l.category === activeCategory),
    [activeCategory],
  );

  const activeLook: AtelierLook = useMemo(
    () => ATELIER_LOOKS.find((l) => l.id === activeLookId) ?? ATELIER_LOOKS[0]!,
    [activeLookId],
  );

  const handleSelectCategory = (cat: AtelierCategory) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    const firstInCat = ATELIER_LOOKS.find((l) => l.category === cat);
    if (firstInCat) setActiveLookId(firstInCat.id);
  };

  useEffect(() => {
    let ticking = false;
    const updateScroll = () => {
      ticking = false;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(rect.height, 1);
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
      className="relative w-full overflow-hidden border-b border-[#E7E0D6] bg-[#FAF8F5]"
    >
      {/* Full-width edge-to-edge editorial viewport */}
      <div className="relative min-h-[620px] w-full sm:h-[calc(100svh-68px)] sm:max-h-[820px]">
        {/* Instant LCP static poster image crossfades smoothly into live WebGL 3D morph canvas */}
        <img
          src={activeLook.image}
          alt={locale === "bn" ? activeLook.labelBn : activeLook.labelEn}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full object-cover object-[68%_18%] transition-opacity duration-500 sm:object-[center_top]",
            canvasReady && !useFallback ? "opacity-0" : "opacity-100",
          )}
        />

        {/* Live WebGL 3D Silk-Morph, Depth Parallax & Wrist Zoom Engine */}
        {!useFallback ? (
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-500",
              canvasReady ? "opacity-100" : "opacity-0",
            )}
          >
            <AtelierCanvas
              activeLook={activeLook}
              allLooks={ATELIER_LOOKS}
              scrollProgress={scrollProgress}
              onReady={() => setCanvasReady(true)}
              onFallback={() => setUseFallback(true)}
            />
          </div>
        ) : null}

        {/* Gentle warm-linen directional fade so left typography is always razor-sharp */}
        <div
          className="pointer-events-none hidden bg-gradient-to-r from-[#FAF8F5]/95 via-[#FAF8F5]/72 to-transparent sm:absolute sm:inset-y-0 sm:left-0 sm:block sm:w-[46%]"
          aria-hidden="true"
        />
        {/* Mobile lower-half cream fade for crisp dark copy over garment */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#FAF8F5] via-[#FAF8F5]/92 to-transparent sm:h-40 sm:via-[#FAF8F5]/48"
          aria-hidden="true"
        />

        {/* Content container stays aligned to page grid while visual fills 100% viewport width */}
        <div className="pointer-events-none relative z-10 mx-auto flex min-h-[620px] max-w-[1440px] flex-col justify-end px-4 pt-64 pb-6 sm:h-full sm:justify-between sm:px-8 sm:py-10 lg:px-14">
          {/* Top-left editorial copy */}
          <div className="mt-auto max-w-md pb-3 sm:my-auto sm:max-w-[440px] sm:pb-8">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E7E0D6]/80 bg-white/70 px-3 py-1 text-[11px] font-medium text-[#7A5922] backdrop-blur-sm">
              <Sparkles className="size-3.5 text-[#B68D40]" />
              <span>
                {locale === "bn" ? "আয়না ৩ডি ট্রাই-অন · নেত্রকোনা" : "Iona 3D Atelier · Netrokona"}
              </span>
            </p>

            <h1 className="font-serif text-3xl font-semibold leading-[1.15] text-[#1F1A17] sm:text-5xl lg:text-[54px]">
              {locale === "bn" ? activeLook.labelBn : activeLook.labelEn}
            </h1>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#4A413B] sm:text-[15px]">
              {locale === "bn" ? activeLook.subBn : activeLook.subEn}
            </p>

            <p className="mt-3 font-serif text-xl font-semibold text-[#5B2333] tabular-nums sm:text-2xl">
              {locale === "bn" ? activeLook.priceBn : activeLook.priceEn}
            </p>

            <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6">
              <Button
                asChild
                size="lg"
                className="bg-[#5B2333] text-white shadow-[0_8px_22px_rgba(91,35,51,0.22)] hover:bg-[#461A26]"
              >
                <Link href={activeLook.href}>
                  <span>{locale === "bn" ? "এই লুকটি কিনুন" : "Shop This Look"}</span>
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

          {/* Bottom Interactive Bar: 3 Category Tabs + Look Switcher Thumbnails */}
          <div className="pointer-events-auto flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between">
            {/* Category Switcher Tabs: Sharee | Bangles | Borka */}
            <div className="inline-flex w-fit items-center gap-1 rounded-full border border-[#D6CCB9]/90 bg-white/85 p-1 shadow-[0_6px_20px_rgba(31,26,23,0.08)] backdrop-blur-md">
              {ATELIER_CATEGORIES.map((cat) => {
                const isActive = cat.id === activeCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-300 sm:px-5 sm:py-2 sm:text-[13px]",
                      isActive
                        ? "bg-[#5B2333] text-white shadow-sm"
                        : "text-[#4A413B] hover:bg-[#F4EFE8] hover:text-[#5B2333]",
                    )}
                  >
                    {locale === "bn" ? cat.labelBn : cat.labelEn}
                  </button>
                );
              })}
            </div>

            {/* Active Category Item Thumbnails (smooth 3D morph on click) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 lg:justify-end">
              {categoryLooks.map((look) => {
                const isSelected = look.id === activeLookId;
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => setActiveLookId(look.id)}
                    className={cn(
                      "group flex shrink-0 items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left backdrop-blur-md transition-all duration-300 sm:px-3",
                      isSelected
                        ? "border-[#5B2333] bg-white shadow-[0_8px_22px_rgba(91,35,51,0.14)]"
                        : "border-[#E7E0D6]/90 bg-white/75 hover:border-[#B68D40] hover:bg-white/95",
                    )}
                  >
                    {/* Live mini thumbnail preview */}
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-[#E7E0D6] bg-[#F4EFE8]">
                      <img
                        src={look.image}
                        alt=""
                        className={cn(
                          "h-full w-full object-cover transition-transform duration-300 group-hover:scale-105",
                          look.category === "bangles"
                            ? "scale-150 object-[64%_68%]"
                            : "object-[72%_22%]",
                        )}
                      />
                    </span>

                    <span className="min-w-0 pr-1">
                      <span
                        className={cn(
                          "block text-[11px] font-semibold leading-tight whitespace-nowrap sm:text-xs",
                          isSelected ? "text-[#5B2333]" : "text-[#1F1A17]",
                        )}
                      >
                        {locale === "bn" ? look.labelBn : look.labelEn}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#6F655E] tabular-nums whitespace-nowrap">
                        <span
                          className="inline-block size-2 rounded-full border border-black/10"
                          style={{ backgroundColor: look.swatchPrimary }}
                        />
                        {locale === "bn" ? look.priceBn : look.priceEn}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
