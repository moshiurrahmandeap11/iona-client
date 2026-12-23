"use client";

import {
  getMyWishlist,
  listMyOrders,
  listMySupportThreads,
} from "@iona/api-client";
import { useQuery } from "@tanstack/react-query";

const ACTIVE_ORDER_STATUSES = new Set([
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "on_hold",
]);

const OPEN_SUPPORT_STATUSES = new Set([
  "open",
  "pending_admin",
  "waiting_customer",
]);

export function useOverviewData() {
  const ordersQuery = useQuery({
    queryKey: ["me", "orders", { page: 1, page_size: 20 }],
    queryFn: async () => {
      const res = await listMyOrders({
        query: { page: 1, page_size: 20 },
        throwOnError: true,
      });
      return res.data;
    },
  });

  const wishlistQuery = useQuery({
    queryKey: ["me", "wishlist"],
    queryFn: async () => {
      const res = await getMyWishlist({ throwOnError: true });
      return res.data;
    },
  });

  const supportQuery = useQuery({
    queryKey: ["support", "threads", { page: 1, page_size: 20 }],
    queryFn: async () => {
      const res = await listMySupportThreads({
        query: { page: 1, page_size: 20 },
        throwOnError: true,
      });
      return res.data;
    },
  });

  const orders = ordersQuery.data?.items ?? [];
  const totalOrders = ordersQuery.data?.total ?? 0;
  const activeOrders = orders.filter((o) =>
    ACTIVE_ORDER_STATUSES.has(o.status.toLowerCase()),
  ).length;
  const wishlistCount = wishlistQuery.data?.total ?? 0;
  const supportThreads = supportQuery.data?.items ?? [];
  const openSupportCount = supportThreads.filter((t) =>
    OPEN_SUPPORT_STATUSES.has(t.status.toLowerCase()),
  ).length;
  const unreadSupportCount = supportThreads.reduce(
    (sum, t) => sum + (t.unread_by_customer ?? 0),
    0,
  );

  return {
    isLoading:
      ordersQuery.isLoading || wishlistQuery.isLoading || supportQuery.isLoading,
    totalOrders,
    activeOrders,
    wishlistCount,
    openSupportCount,
    unreadSupportCount,
    recentOrders: orders.slice(0, 5),
    ordersError: ordersQuery.error,
  };
}
