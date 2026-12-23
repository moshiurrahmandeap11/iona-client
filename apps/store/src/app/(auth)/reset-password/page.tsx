import { Suspense } from "react";
import { ResetPasswordView } from "@/modules/auth";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#6F655E]">লোড হচ্ছে...</div>}>
      <ResetPasswordView />
    </Suspense>
  );
}
