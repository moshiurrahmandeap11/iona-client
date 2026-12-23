"use client";

import { ArtisanStory } from "./artisan-story";
import { CategoryShowcase } from "./category-showcase";
import { FeaturedProducts } from "./featured-products";
import { HeroSection } from "./hero-section";
import { TrustStrip } from "./trust-strip";

export function HomeView() {
  return (
    <div>
      <HeroSection />
      <CategoryShowcase />
      <FeaturedProducts />
      <TrustStrip />
      <ArtisanStory />
    </div>
  );
}
