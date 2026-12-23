import { PaymentsView } from "@/modules/payments";
import { Suspense } from "react";

export default function PaymentsPage() {
  return (
    <Suspense fallback={null}>
      <PaymentsView />
    </Suspense>
  );
}
