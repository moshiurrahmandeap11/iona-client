import { Suspense } from "react";
import { VerifyEmailView } from "@/modules/auth";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#6F655E]">লোড হচ্ছে...</div>}>
      <VerifyEmailView />
    </Suspense>
  );
}
