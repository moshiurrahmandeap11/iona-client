"use client";

import {
  type CouponCreateRequest,
  type CouponUpdateRequest,
  adminCreateCoupon,
  adminDeleteCoupon,
  adminListCouponUsages,
  adminListCoupons,
  adminUpdateCoupon,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const COUPONS_QUERY_KEY = ["admin", "coupons"] as const;

export function useAdminCouponsList(params: {
  search: string;
  isActive?: boolean | null;
  page: number;
}) {
  return useQuery({
    queryKey: [...COUPONS_QUERY_KEY, "list", params],
    queryFn: async () => {
      const res = await adminListCoupons({
        query: {
          search: params.search.trim() || undefined,
          is_active: params.isActive ?? undefined,
          page: params.page,
          page_size: 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useCouponUsages(couponId: string | null, page = 1) {
  return useQuery({
    queryKey: [...COUPONS_QUERY_KEY, "usages", couponId, page],
    enabled: Boolean(couponId),
    queryFn: async () => {
      const res = await adminListCouponUsages({
        path: { coupon_id: couponId! },
        query: { page, page_size: 20 },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useCreateCouponMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CouponCreateRequest) => {
      const res = await adminCreateCoupon({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: COUPONS_QUERY_KEY });
    },
  });
}

export function useUpdateCouponMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: CouponUpdateRequest }) => {
      const res = await adminUpdateCoupon({
        path: { coupon_id: id },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: COUPONS_QUERY_KEY });
    },
  });
}

export function useDeleteCouponMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await adminDeleteCoupon({ path: { coupon_id: id }, throwOnError: true });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: COUPONS_QUERY_KEY });
    },
  });
}
