import { Suspense } from "react";
import { ResetPasswordView } from "@/modules/auth";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#6F655E]">Loading…</div>}>
      <ResetPasswordView />
    </Suspense>
  );
}
