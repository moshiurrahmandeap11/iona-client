import { Suspense } from "react";
import { TrackingView } from "@/modules/tracking";

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-12 text-sm text-[#6F655E]">লোড হচ্ছে...</div>}>
      <TrackingView />
    </Suspense>
  );
}
