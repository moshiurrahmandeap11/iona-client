"use client";

import { useLocale } from "@iona/auth";
import { Button } from "@iona/ui";
import { cn } from "@iona/utils";
import { ArrowRight, Layers, Loader2, MoveHorizontal, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { GLB_CATEGORIES, GLB_PRESETS, type GlbCategory, type GlbPreset } from "./hero-3d/atelier-looks";

const AtelierCanvas = dynamic(
  () => import("./hero-3d/atelier-canvas").then((mod) => mod.AtelierCanvas),
  { ssr: false },
);

export function HeroSection() {
  const { locale } = useLocale();

  const [activeCategory, setActiveCategory] = useState<GlbCategory>("sharee");
  const [activePresetId, setActivePresetId] = useState<string>("sharee-plum");
  const [exploded, setExploded] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [ready, setReady] = useState(false);
  const [loadingModel, setLoadingModel] = useState(true);
  const [useFallback, setUseFallback] = useState(false);

  const categoryPresets = useMemo(
    () => GLB_PRESETS.filter((p) => p.category === activeCategory),
    [activeCategory],
  );

  const activePreset: GlbPreset = useMemo(
    () => GLB_PRESETS.find((p) => p.id === activePresetId) ?? GLB_PRESETS[0]!,
    [activePresetId],
  );

  const handleCategoryChange = (cat: GlbCategory) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    const first = GLB_PRESETS.find((p) => p.category === cat);
    if (first) setActivePresetId(first.id);
  };

  return (
    <section className="relative w-full overflow-hidden border-b border-[#E7E0D6] bg-gradient-to-br from-[#FAF8F5] via-[#F4EEE5] to-[#EAE0D0]">
      {/* Subtle warm boutique ambient studio glow */}
      <div
        className="pointer-events-none absolute -top-24 right-[12%] h-96 w-96 rounded-full bg-[#B68D40]/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-[36%] h-80 w-80 rounded-full bg-[#5B2333]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative min-h-[590px] w-full sm:h-[calc(100svh-68px)] sm:min-h-[600px] sm:max-h-[820px]">
        {/* Real Interactive 3D .glb Stage (360° Orbit + Explode + Live PBR Swaps) */}
        {!useFallback ? (
          <div className="relative h-[300px] w-full sm:absolute sm:inset-0 sm:h-full">
            <AtelierCanvas
              activePreset={activePreset}
              exploded={exploded}
              resetSignal={resetSignal}
              onReady={() => {
                setReady(true);
                setLoadingModel(false);
              }}
              onLoading={setLoadingModel}
              onFallback={() => setUseFallback(true)}
            />
            {loadingModel || !ready ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center sm:pl-[28%]">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D6CCB9] bg-white/85 px-4 py-2 text-xs font-medium text-[#5B2333] backdrop-blur-sm">
                  <Loader2 className="size-3.5 animate-spin" />
                  {locale === "bn" ? "৩ডি মডেল লোড হচ্ছে..." : "Loading 3D model..."}
                </span>
              </div>
            ) : null}
          </div>
        ) : (
          <img
            src="/images/hero-editorial.jpg"
            alt="Iona — Modest borka, sharee and glass bangles"
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
        )}

        {/* Left soft warm linen fade so editorial typography never competes with the 3D object */}
        <div
          className="pointer-events-none hidden bg-gradient-to-r from-[#FAF8F5]/92 via-[#FAF8F5]/62 to-transparent sm:absolute sm:inset-y-0 sm:left-0 sm:block sm:w-[40%]"
          aria-hidden="true"
        />

        {/* Editorial Content & Interactive 3D Controls */}
        <div className="pointer-events-none relative z-10 mx-auto flex flex-col justify-between px-4 pb-6 pt-2 sm:h-full sm:max-w-[1440px] sm:px-8 sm:py-10 lg:px-14">
          {/* Left Typography */}
          <div className="max-w-md sm:my-auto sm:max-w-[390px] lg:max-w-[440px]">
            <p className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#E7E0D6] bg-white/80 px-3 py-1 text-[11px] font-medium text-[#7A5922] backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#B68D40]" />
              <span>
                {locale === "bn"
                  ? "রিয়েল ৩ডি .GLB স্টুডিও · নেত্রকোনা"
                  : "Real-Time 3D .GLB Studio · Netrokona"}
              </span>
            </p>

            <h1 className="font-serif text-3xl font-semibold leading-[1.15] text-[#1F1A17] sm:text-5xl lg:text-[52px]">
              {locale === "bn" ? activePreset.labelBn : activePreset.labelEn}
            </h1>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#4A413B] sm:text-[15px]">
              {locale === "bn" ? activePreset.subBn : activePreset.subEn}
            </p>

            <p className="mt-3 font-serif text-xl font-semibold text-[#5B2333] tabular-nums sm:text-2xl">
              {locale === "bn" ? activePreset.priceBn : activePreset.priceEn}
            </p>

            <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2.5">
              <Button
                asChild
                size="lg"
                className="bg-[#5B2333] text-white shadow-[0_8px_22px_rgba(91,35,51,0.22)] hover:bg-[#461A26]"
              >
                <Link href={activePreset.href}>
                  <span>{locale === "bn" ? "এই পণ্যটি দেখুন" : "View Product"}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <button
                type="button"
                onClick={() => setExploded((prev) => !prev)}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-all",
                  exploded
                    ? "border-[#5B2333] bg-[#5B2333] text-white shadow-sm"
                    : "border-[#D6CCB9] bg-white/90 text-[#1F1A17] backdrop-blur-sm hover:border-[#5B2333] hover:text-[#5B2333]",
                )}
              >
                <Layers className="size-4" />
                <span>
                  {exploded
                    ? locale === "bn"
                      ? "একসাথে করুন"
                      : "Assemble"
                    : locale === "bn"
                      ? "খুলে দেখুন"
                      : "Take Apart"}
                </span>
              </button>
            </div>

            {!useFallback ? (
              <div className="pointer-events-auto mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/75 px-3 text-[11px] font-medium text-[#6F655E] backdrop-blur-sm">
                  <MoveHorizontal className="size-3.5 text-[#B68D40]" />
                  {locale === "bn" ? "৩৬০° ঘুরিয়ে দেখুন" : "Drag to orbit 360°"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setExploded(false);
                    setResetSignal((n) => n + 1);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E7E0D6] bg-white/75 px-3 text-[11px] font-medium text-[#6F655E] backdrop-blur-sm hover:border-[#5B2333] hover:text-[#5B2333]"
                >
                  <RotateCcw className="size-3" />
                  <span>{locale === "bn" ? "রিসেট" : "Reset"}</span>
                </button>
              </div>
            ) : null}
          </div>

          {/* Bottom Full-Width Bar: 3 Real 3D .GLB Models + PBR Material Presets */}
          <div className="pointer-events-auto mt-5 flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between">
            {/* 3D Model Category Tabs: Sharee 3D | Bangles 3D | Borka 3D */}
            <div className="inline-flex w-fit items-center gap-1 rounded-full border border-[#D6CCB9] bg-white/90 p-1 shadow-[0_6px_20px_rgba(31,26,23,0.08)] backdrop-blur-md">
              {GLB_CATEGORIES.map((cat) => {
                const isActive = cat.id === activeCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:px-5 sm:py-2 sm:text-[13px]",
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

            {/* Active 3D Model PBR Material Presets */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 lg:justify-end">
              {categoryPresets.map((preset) => {
                const selected = preset.id === activePresetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActivePresetId(preset.id)}
                    className={cn(
                      "flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left backdrop-blur-md transition-all",
                      selected
                        ? "border-[#5B2333] bg-white shadow-[0_8px_22px_rgba(91,35,51,0.14)]"
                        : "border-[#E7E0D6] bg-white/80 hover:border-[#B68D40] hover:bg-white",
                    )}
                  >
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white shadow-inner"
                      style={{ backgroundColor: preset.swatchPrimary }}
                    >
                      <span
                        className="size-3 rounded-full border border-white/80"
                        style={{ backgroundColor: preset.swatchAccent }}
                      />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-[11px] font-semibold leading-tight whitespace-nowrap sm:text-xs",
                          selected ? "text-[#5B2333]" : "text-[#1F1A17]",
                        )}
                      >
                        {locale === "bn" ? preset.labelBn : preset.labelEn}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-[#6F655E] tabular-nums whitespace-nowrap">
                        {locale === "bn" ? preset.priceBn : preset.priceEn}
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
