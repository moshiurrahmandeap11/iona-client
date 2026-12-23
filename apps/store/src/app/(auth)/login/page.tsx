import { Suspense } from "react";
import { LoginView } from "@/modules/auth";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#6F655E]">লোড হচ্ছে...</div>}>
      <LoginView />
    </Suspense>
  );
}
