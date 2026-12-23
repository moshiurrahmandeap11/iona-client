import { Suspense } from "react";
import { CatalogView } from "@/modules/catalog";

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#6F655E]">লোড হচ্ছে...</div>}>
      <CatalogView />
    </Suspense>
  );
}
