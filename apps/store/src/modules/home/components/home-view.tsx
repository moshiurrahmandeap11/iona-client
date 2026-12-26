"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { ArtisanStory } from "./artisan-story";
import { CategoryShowcase } from "./category-showcase";
import { FeaturedProducts } from "./featured-products";
import { BANGLE_PRESETS, type BanglePreset, type FinishMode } from "./hero-3d/atelier-looks";
import { HeroSection } from "./hero-section";
import { TrustStrip } from "./trust-strip";

const BangleScrollFlight = dynamic(
  () => import("./hero-3d/bangle-scroll-flight").then((mod) => mod.BangleScrollFlight),
  { ssr: false },
);

export function HomeView() {
  const [activePresetId, setActivePresetId] = useState<string>("bangles-plum");
  const [finish, setFinish] = useState<FinishMode>("glass");
  const [looseDetached, setLooseDetached] = useState(false);

  const activePreset: BanglePreset = useMemo(
    () => BANGLE_PRESETS.find((p) => p.id === activePresetId) ?? BANGLE_PRESETS[0]!,
    [activePresetId],
  );

  return (
    <div className="relative">
      {/* Real 3D scroll-linked twin bangles: Hero -> Shop by Category slot -> Background Watermark */}
      <BangleScrollFlight
        preset={activePreset}
        finish={finish}
        onDetachChange={setLooseDetached}
      />

      <HeroSection
        activePresetId={activePresetId}
        finish={finish}
        looseDetached={looseDetached}
        onPresetChange={(p) => setActivePresetId(p.id)}
        onFinishChange={setFinish}
      />

      <div className="relative z-10">
        <CategoryShowcase />
        <FeaturedProducts />
        <TrustStrip />
        <ArtisanStory />
      </div>
    </div>
  );
}
