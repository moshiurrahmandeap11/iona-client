"use client";

import { useLocale } from "@iona/auth";
import { Button } from "@iona/ui";
import { cn } from "@iona/utils";
import { ArrowRight, Layers, Loader2, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BANGLE_PRESETS,
  FINISH_MODES,
  STACK_SIZES,
  VIEW_ANGLES,
  type BanglePreset,
  type FinishMode,
  type StackSize,
  type ViewAngle,
} from "./hero-3d/atelier-looks";

const AtelierCanvas = dynamic(
  () => import("./hero-3d/atelier-canvas").then((mod) => mod.AtelierCanvas),
  { ssr: false },
);

interface HeroSectionProps {
  activePresetId?: string;
  finish?: FinishMode;
  looseDetached?: boolean;
  onPresetChange?: (preset: BanglePreset) => void;
  onFinishChange?: (finish: FinishMode) => void;
}

export function HeroSection({
  activePresetId: controlledPresetId,
  finish: controlledFinish,
  looseDetached = false,
  onPresetChange,
  onFinishChange,
}: HeroSectionProps = {}) {
  const { locale } = useLocale();

  const [localPresetId, setLocalPresetId] = useState<string>("bangles-plum");
  const [localFinish, setLocalFinish] = useState<FinishMode>("glass");
  const activePresetId = controlledPresetId ?? localPresetId;
  const finish = controlledFinish ?? localFinish;

  const [stackSize, setStackSize] = useState<StackSize>("bridal");
  const [showCrowns, setShowCrowns] = useState(true);
  const [spread, setSpread] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [viewCommand, setViewCommand] = useState<{ angle: ViewAngle; seq: number } | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [ready, setReady] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  const activePreset: BanglePreset = useMemo(
    () => BANGLE_PRESETS.find((p) => p.id === activePresetId) ?? BANGLE_PRESETS[0]!,
    [activePresetId],
  );

  const isSpread = spread > 0.35;

  const handleSelectPreset = (preset: BanglePreset) => {
    setLocalPresetId(preset.id);
    setLocalFinish(preset.defaultFinish);
    setShowCrowns(preset.defaultPearls);
    onPresetChange?.(preset);
    onFinishChange?.(preset.defaultFinish);
  };

  const handleFinishChange = (nextFinish: FinishMode) => {
    setLocalFinish(nextFinish);
    onFinishChange?.(nextFinish);
  };

  const handleToggleSpread = () => {
    setSpread((prev) => (prev > 0.35 ? 0 : 1));
  };

  const handleViewAngle = (angle: ViewAngle) => {
    setViewCommand((prev) => ({ angle, seq: (prev?.seq ?? 0) + 1 }));
  };

  return (
    <section
      id="iona-hero-stage"
      className="relative z-10 w-full overflow-hidden border-b border-[#E7E0D6] bg-gradient-to-br from-[#FAF8F5] via-[#F4EEE5] to-[#EAE0D0]"
    >
      <div
        className="pointer-events-none absolute -top-24 right-[10%] h-96 w-96 rounded-full bg-[#B68D40]/14 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-[34%] h-80 w-80 rounded-full bg-[#5B2333]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative min-h-[620px] w-full sm:h-[calc(100svh-68px)] sm:min-h-[600px] sm:max-h-[820px]">
        {/* Photoreal Interactive Glass Bangles Stage */}
        {!useFallback ? (
          <div className="relative h-[300px] w-full sm:absolute sm:inset-0 sm:h-full">
            <AtelierCanvas
              preset={activePreset}
              finish={finish}
              stackSize={stackSize}
              showCrowns={showCrowns}
              spread={spread}
              autoRotate={autoRotate}
              looseDetached={looseDetached}
              viewCommand={viewCommand}
              resetSignal={resetSignal}
              onReady={() => setReady(true)}
              onAutoRotateChange={setAutoRotate}
              onFallback={() => setUseFallback(true)}
            />
            {!ready ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center sm:pl-[26%]">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D6CCB9] bg-white/85 px-4 py-2 text-xs font-medium text-[#5B2333] backdrop-blur-sm">
                  <Loader2 className="size-3.5 animate-spin" />
                  {locale === "bn" ? "লোড হচ্ছে..." : "Loading..."}
                </span>
              </div>
            ) : null}
          </div>
        ) : (
          <img
            src="/images/cat-churi.jpg"
            alt="Iona — Handcrafted glass bangles"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
        )}

        {/* Left soft cream gradient for crisp editorial typography */}
        <div
          className="pointer-events-none hidden bg-gradient-to-r from-[#FAF8F5]/94 via-[#FAF8F5]/64 to-transparent sm:absolute sm:inset-y-0 sm:left-0 sm:block sm:w-[38%]"
          aria-hidden="true"
        />

        {/* Editorial Content & Flexible Bangle Studio Controls */}
        <div className="pointer-events-none relative z-10 mx-auto flex flex-col justify-between px-4 pb-6 pt-2 sm:h-full sm:max-w-[1440px] sm:px-8 sm:py-10 lg:px-14">
          <div className="max-w-md sm:my-auto sm:max-w-[400px] lg:max-w-[430px]">
            <p className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#E7E0D6] bg-white/85 px-3 py-1 text-[11px] font-medium text-[#7A5922] backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#B68D40]" />
              <span>
                {locale === "bn" ? "আয়না চুড়ি স্টুডিও · নেত্রকোনা" : "Iona Churi Studio · Netrokona"}
              </span>
            </p>

            <h1 className="font-serif text-3xl font-semibold leading-[1.13] text-[#1F1A17] sm:text-5xl lg:text-[52px]">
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
                  <span>{locale === "bn" ? "এই সেটটি দেখুন" : "View Bangle Set"}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <button
                type="button"
                onClick={handleToggleSpread}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-all",
                  isSpread
                    ? "border-[#5B2333] bg-[#5B2333] text-white shadow-sm"
                    : "border-[#D6CCB9] bg-white/90 text-[#1F1A17] backdrop-blur-sm hover:border-[#5B2333] hover:text-[#5B2333]",
                )}
              >
                <Layers className="size-4" />
                <span>
                  {isSpread
                    ? locale === "bn"
                      ? "একসাথে সাজান"
                      : "Stack Together"
                    : locale === "bn"
                      ? "আলাদা করে দেখুন"
                      : "Spread Stack"}
                </span>
              </button>
            </div>

            {/* Flexible live jewelry customization controls */}
            {!useFallback ? (
              <div className="pointer-events-auto mt-4 flex flex-col gap-2">
                {/* Continuous ring spread slider */}
                <label className="flex max-w-[300px] items-center gap-2.5 rounded-full border border-[#E7E0D6] bg-white/85 px-3 py-1.5 backdrop-blur-sm">
                  <span className="shrink-0 text-[11px] font-medium text-[#6F655E]">
                    {locale === "bn" ? "ছড়িয়ে দেখুন" : "Spread"}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(spread * 100)}
                    onChange={(e) => setSpread(Number(e.target.value) / 100)}
                    aria-label={locale === "bn" ? "চুড়ি ছড়িয়ে দেখুন" : "Spread bangle stack"}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#E3DACD] accent-[#5B2333]"
                  />
                  <span className="w-8 shrink-0 text-right text-[10px] font-semibold text-[#5B2333] tabular-nums">
                    {Math.round(spread * 100)}%
                  </span>
                </label>

                {/* Finish (Glass / Velvet / Gold) + Stack Size (11 / 17 / 21) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center rounded-full border border-[#E7E0D6] bg-white/85 p-0.5 backdrop-blur-sm">
                    {FINISH_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleFinishChange(m.id)}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                          finish === m.id
                            ? "bg-[#5B2333] text-white"
                            : "text-[#4A413B] hover:bg-[#F4EFE8] hover:text-[#5B2333]",
                        )}
                      >
                        {locale === "bn" ? m.labelBn : m.labelEn}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex items-center rounded-full border border-[#E7E0D6] bg-white/85 p-0.5 backdrop-blur-sm">
                    {STACK_SIZES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setStackSize(s.id)}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-colors",
                          stackSize === s.id
                            ? "bg-[#B68D40] text-white"
                            : "text-[#4A413B] hover:bg-[#F4EFE8] hover:text-[#7A5922]",
                        )}
                      >
                        {locale === "bn" ? s.labelBn : s.labelEn}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowCrowns((p) => !p)}
                    className={cn(
                      "inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors backdrop-blur-sm",
                      showCrowns
                        ? "border-[#B68D40] bg-[#FAF1DF] text-[#7A5922]"
                        : "border-[#E7E0D6] bg-white/85 text-[#6F655E] hover:border-[#B68D40]",
                    )}
                  >
                    <Sparkles className="size-3" />
                    <span>{locale === "bn" ? "মুক্তা ও পাথর" : "Pearls"}</span>
                  </button>
                </div>

                {/* Camera angles + auto-rotate + reset */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center rounded-full border border-[#E7E0D6] bg-white/85 p-0.5 backdrop-blur-sm">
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
                    className="inline-flex size-7 items-center justify-center rounded-full border border-[#E7E0D6] bg-white/85 text-[#6F655E] backdrop-blur-sm hover:border-[#5B2333] hover:text-[#5B2333]"
                  >
                    {autoRotate ? <Pause className="size-3" /> : <Play className="size-3" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSpread(0);
                      setResetSignal((n) => n + 1);
                    }}
                    aria-label="Reset view"
                    className="inline-flex size-7 items-center justify-center rounded-full border border-[#E7E0D6] bg-white/85 text-[#6F655E] backdrop-blur-sm hover:border-[#5B2333] hover:text-[#5B2333]"
                  >
                    <RotateCcw className="size-3" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Bottom Bar: 4 Signature Glass Bangle Editions */}
          <div className="pointer-events-auto mt-4 flex items-center gap-2 overflow-x-auto pb-0.5 lg:justify-end">
            {BANGLE_PRESETS.map((preset) => {
              const selected = preset.id === activePresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left backdrop-blur-md transition-all",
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
    </section>
  );
}
