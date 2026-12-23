import { Suspense } from "react";
import { RegisterView } from "@/modules/auth";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[#6F655E]">লোড হচ্ছে...</div>}>
      <RegisterView />
    </Suspense>
  );
}
