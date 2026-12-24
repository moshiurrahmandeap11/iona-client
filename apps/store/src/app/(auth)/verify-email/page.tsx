import { Suspense } from "react";
import { VerifyEmailView } from "@/modules/auth";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#6F655E]">Loading…</div>}>
      <VerifyEmailView />
    </Suspense>
  );
}
