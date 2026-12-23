"use client";

import {
  cancelMyOrder,
  getMyOrder,
  getMyOrderTracking,
  getPaymentMethods,
  listMyOrders,
  retryOrderBkashPayment,
} from "@iona/api-client";
import { normalizeBdPhone } from "@iona/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BkashRetryFormValues } from "../schemas";

export function useMyOrders(page: number, pageSize = 10) {
  return useQuery({
    queryKey: ["me", "orders", { page, page_size: pageSize }],
    queryFn: async () => {
      const res = await listMyOrders({
        query: { page, page_size: pageSize },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useMyOrder(orderNumber: string) {
  return useQuery({
    queryKey: ["me", "order", orderNumber],
    enabled: Boolean(orderNumber),
    queryFn: async () => {
      const res = await getMyOrder({
        path: { order_number: orderNumber },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useMyOrderTracking(orderNumber: string) {
  return useQuery({
    queryKey: ["me", "order", orderNumber, "tracking"],
    enabled: Boolean(orderNumber),
    queryFn: async () => {
      const res = await getMyOrderTracking({
        path: { order_number: orderNumber },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function usePaymentMethods(enabled = true) {
  return useQuery({
    queryKey: ["public", "payment-methods"],
    enabled,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const res = await getPaymentMethods({ throwOnError: true });
      return res.data;
    },
  });
}

export function useCancelMyOrder(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reason?: string) => {
      const res = await cancelMyOrder({
        path: { order_number: orderNumber },
        body: { reason: reason?.trim() || null },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["me", "order", orderNumber], updated);
      queryClient.invalidateQueries({ queryKey: ["me", "order", orderNumber, "tracking"] });
      queryClient.invalidateQueries({ queryKey: ["me", "orders"] });
    },
  });
}

export function useRetryBkashPayment(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: BkashRetryFormValues) => {
      const res = await retryOrderBkashPayment({
        path: { order_number: orderNumber },
        body: {
          phone: normalizeBdPhone(values.phone),
          bkash_sender_number: normalizeBdPhone(values.bkash_sender_number),
          bkash_trx_id: values.bkash_trx_id.trim().toUpperCase(),
        },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "order", orderNumber] });
      queryClient.invalidateQueries({ queryKey: ["me", "order", orderNumber, "tracking"] });
      queryClient.invalidateQueries({ queryKey: ["me", "orders"] });
    },
  });
}
