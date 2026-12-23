import { OrdersListView } from "@/modules/orders";
import { Suspense } from "react";

export default function OrdersPage() {
  return (
    <Suspense fallback={null}>
      <OrdersListView />
    </Suspense>
  );
}
