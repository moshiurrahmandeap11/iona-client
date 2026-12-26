"use client";

import { useLocale } from "@iona/auth";
import { Button } from "@iona/ui";
import { cn } from "@iona/utils";
import { ArrowRight, Layers, Loader2, Pause, Play, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  GLB_CATEGORIES,
  GLB_PRESETS,
  type GlbCategory,
  type GlbPreset,
  type ViewAngle,
} from "./hero-3d/atelier-looks";

const AtelierCanvas = dynamic(
  () => import("./hero-3d/atelier-canvas").then((mod) => mod.AtelierCanvas),
  { ssr: false },
);

const VIEW_ANGLES: ReadonlyArray<{ id: ViewAngle; labelEn: string; labelBn: string }> = [
  { id: "front", labelEn: "Front", labelBn: "সামনে" },
  { id: "side", labelEn: "Side", labelBn: "পাশ" },
  { id: "back", labelEn: "Back", labelBn: "পেছনে" },
];

export function HeroSection() {
  const { locale } = useLocale();

  const [activeCategory, setActiveCategory] = useState<GlbCategory>("sharee");
  const [activePresetId, setActivePresetId] = useState<string>("sharee-plum");
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [viewCommand, setViewCommand] = useState<{ angle: ViewAngle; seq: number } | null>(null);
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

  const isSeparated = explodeAmount > 0.35;

  const handleCategoryChange = (cat: GlbCategory) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    const first = GLB_PRESETS.find((p) => p.category === cat);
    if (first) setActivePresetId(first.id);
    setExplodeAmount(0);
  };

  const handleToggleSeparate = () => {
    setExplodeAmount((prev) => (prev > 0.35 ? 0 : 1));
  };

  const handleViewAngle = (angle: ViewAngle) => {
    setViewCommand((prev) => ({ angle, seq: (prev?.seq ?? 0) + 1 }));
  };

  return (
    <section className="relative w-full overflow-hidden border-b border-[#E7E0D6] bg-gradient-to-br from-[#FAF8F5] via-[#F4EEE5] to-[#EAE0D0]">
      <div
        className="pointer-events-none absolute -top-24 right-[12%] h-96 w-96 rounded-full bg-[#B68D40]/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-[36%] h-80 w-80 rounded-full bg-[#5B2333]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative min-h-[600px] w-full sm:h-[calc(100svh-68px)] sm:min-h-[600px] sm:max-h-[820px]">
        {/* Interactive Sculpted Lookbook Stage */}
        {!useFallback ? (
          <div className="relative h-[300px] w-full sm:absolute sm:inset-0 sm:h-full">
            <AtelierCanvas
              activePreset={activePreset}
              explodeAmount={explodeAmount}
              autoRotate={autoRotate}
              viewCommand={viewCommand}
              resetSignal={resetSignal}
              onReady={() => {
                setReady(true);
                setLoadingModel(false);
              }}
              onLoading={setLoadingModel}
              onAutoRotateChange={setAutoRotate}
              onFallback={() => setUseFallback(true)}
            />
            {loadingModel || !ready ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center sm:pl-[28%]">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D6CCB9] bg-white/85 px-4 py-2 text-xs font-medium text-[#5B2333] backdrop-blur-sm">
                  <Loader2 className="size-3.5 animate-spin" />
                  {locale === "bn" ? "লোড হচ্ছে..." : "Loading..."}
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

        {/* Soft left fade so editorial typography reads crisply */}
        <div
          className="pointer-events-none hidden bg-gradient-to-r from-[#FAF8F5]/92 via-[#FAF8F5]/62 to-transparent sm:absolute sm:inset-y-0 sm:left-0 sm:block sm:w-[38%]"
          aria-hidden="true"
        />

        {/* Editorial Content & Flexible Interactive Controls */}
        <div className="pointer-events-none relative z-10 mx-auto flex flex-col justify-between px-4 pb-6 pt-2 sm:h-full sm:max-w-[1440px] sm:px-8 sm:py-10 lg:px-14">
          <div className="max-w-md sm:my-auto sm:max-w-[380px] lg:max-w-[420px]">
            <p className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#E7E0D6] bg-white/80 px-3 py-1 text-[11px] font-medium text-[#7A5922] backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#B68D40]" />
              <span>
                {locale === "bn" ? "আয়না কালেকশন · নেত্রকোনা" : "Iona Atelier · Netrokona"}
              </span>
            </p>

            <h1 className="font-serif text-3xl font-semibold leading-[1.14] text-[#1F1A17] sm:text-5xl lg:text-[52px]">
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
                  <span>{locale === "bn" ? "পণ্যটি দেখুন" : "View Product"}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <button
                type="button"
                onClick={handleToggleSeparate}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-all",
                  isSeparated
                    ? "border-[#5B2333] bg-[#5B2333] text-white shadow-sm"
                    : "border-[#D6CCB9] bg-white/90 text-[#1F1A17] backdrop-blur-sm hover:border-[#5B2333] hover:text-[#5B2333]",
                )}
              >
                <Layers className="size-4" />
                <span>
                  {isSeparated
                    ? locale === "bn"
                      ? "পরে দেখুন"
                      : "Wear Outfit"
                    : locale === "bn"
                      ? "আলাদা দেখুন"
                      : "Separate Layers"}
                </span>
              </button>
            </div>

            {/* Flexible interactive controls: continuous layer slider + angles + play/pause + reset */}
            {!useFallback ? (
              <div className="pointer-events-auto mt-3.5 flex flex-col gap-2">
                <label className="flex max-w-[290px] items-center gap-2.5 rounded-full border border-[#E7E0D6] bg-white/80 px-3 py-1.5 backdrop-blur-sm">
                  <span className="shrink-0 text-[11px] font-medium text-[#6F655E]">
                    {locale === "bn" ? "লেয়ার" : "Layers"}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(explodeAmount * 100)}
                    onChange={(e) => setExplodeAmount(Number(e.target.value) / 100)}
                    aria-label={locale === "bn" ? "পোশাকের লেয়ার আলাদা করুন" : "Separate outfit layers"}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#E3DACD] accent-[#5B2333]"
                  />
                  <span className="w-8 shrink-0 text-right text-[10px] font-semibold text-[#5B2333] tabular-nums">
                    {Math.round(explodeAmount * 100)}%
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center rounded-full border border-[#E7E0D6] bg-white/80 p-0.5 backdrop-blur-sm">
                    {VIEW_ANGLES.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleViewAngle(v.id)}
                        className="rounded-full px-2.5 py-1 text-[11px] font-medium text-[#4A413B] transition-colors hover:bg-[#F4EFE8] hover:text-[#5B2333]"
                      >
                        {locale === "bn" ? v.labelBn : v.labelEn}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setAutoRotate((r) => !r)}
                    aria-label={autoRotate ? "Pause rotation" : "Resume rotation"}
                    className="inline-flex size-7 items-center justify-center rounded-full border border-[#E7E0D6] bg-white/80 text-[#6F655E] backdrop-blur-sm hover:border-[#5B2333] hover:text-[#5B2333]"
                  >
                    {autoRotate ? <Pause className="size-3" /> : <Play className="size-3" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setExplodeAmount(0);
                      setResetSignal((n) => n + 1);
                    }}
                    aria-label="Reset view"
                    className="inline-flex size-7 items-center justify-center rounded-full border border-[#E7E0D6] bg-white/80 text-[#6F655E] backdrop-blur-sm hover:border-[#5B2333] hover:text-[#5B2333]"
                  >
                    <RotateCcw className="size-3" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Bottom Bar: Category Tabs + Color/Design Swatches */}
          <div className="pointer-events-auto mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between">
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
