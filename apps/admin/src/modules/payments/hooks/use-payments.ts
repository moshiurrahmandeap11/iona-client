"use client";

import {
  adminCollectCodPayment,
  adminListPayments,
  adminListPendingBkash,
  adminLogOrderContact,
  adminRefundPayment,
  adminRejectPayment,
  adminVerifyPayment,
  getErrorMessage,
} from "@iona/api-client";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const PAYMENTS_KEYS = {
  all: ["admin", "payments"] as const,
  pending: (page: number) => [...PAYMENTS_KEYS.all, "pending", page] as const,
  list: (params: { status?: string; method?: string; page: number }) =>
    [...PAYMENTS_KEYS.all, "list", params] as const,
};

export function usePendingBkashPayments(page: number) {
  return useQuery({
    queryKey: PAYMENTS_KEYS.pending(page),
    queryFn: async () => {
      const res = await adminListPendingBkash({
        query: { page, page_size: 20 },
        throwOnError: true,
      });
      return res.data;
    },
    refetchInterval: 30_000,
  });
}

export function usePaymentsList(params: {
  status?: string;
  method?: string;
  page: number;
}) {
  return useQuery({
    queryKey: PAYMENTS_KEYS.list(params),
    queryFn: async () => {
      const res = await adminListPayments({
        query: {
          status: params.status || undefined,
          method: params.method || undefined,
          page: params.page,
          page_size: 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useVerifyPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (paymentId: string) => {
      const res = await adminVerifyPayment({
        path: { payment_id: paymentId },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PAYMENTS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success("বিকাশ পেমেন্ট যাচাই সম্পন্ন হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "পেমেন্ট যাচাই করা যায়নি"));
    },
  });
}

export function useRejectPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ paymentId, reason }: { paymentId: string; reason: string }) => {
      const res = await adminRejectPayment({
        path: { payment_id: paymentId },
        body: { reason },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PAYMENTS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success("পেমেন্ট প্রত্যাখ্যান করা হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "পেমেন্ট প্রত্যাখ্যান করা যায়নি"));
    },
  });
}

export function useCollectCodPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (paymentId: string) => {
      const res = await adminCollectCodPayment({
        path: { payment_id: paymentId },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PAYMENTS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      toast.success("COD পেমেন্ট সংগ্রহ হিসেবে চিহ্নিত হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "COD সংগ্রহ আপডেট করা যায়নি"));
    },
  });
}

export function useRefundPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ paymentId, note }: { paymentId: string; note?: string }) => {
      const res = await adminRefundPayment({
        path: { payment_id: paymentId },
        body: { note: note || null },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PAYMENTS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      toast.success("রিফান্ড চিহ্নিত হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "রিফান্ড আপডেট করা যায়নি"));
    },
  });
}

export function useLogPaymentContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, note }: { orderId: string; note: string }) => {
      const res = await adminLogOrderContact({
        path: { order_id: orderId },
        body: { note },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PAYMENTS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      toast.success("যোগাযোগের নোট সংরক্ষণ হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "যোগাযোগের নোট রাখা যায়নি"));
    },
  });
}
