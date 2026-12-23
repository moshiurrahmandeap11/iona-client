"use client";

import {
  type ReviewStatus,
  adminApproveReview,
  adminDeleteReview,
  adminListReviews,
  adminRejectReview,
  adminReplyReview,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const REVIEWS_QUERY_KEY = ["admin", "reviews"] as const;

export function useAdminReviewsList(params: {
  status?: ReviewStatus;
  page: number;
}) {
  return useQuery({
    queryKey: [...REVIEWS_QUERY_KEY, "list", params],
    queryFn: async () => {
      const res = await adminListReviews({
        query: {
          status: params.status ?? undefined,
          page: params.page,
          page_size: 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useApproveReviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (reviewId: string) => {
      const res = await adminApproveReview({
        path: { review_id: reviewId },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: REVIEWS_QUERY_KEY });
    },
  });
}

export function useRejectReviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (reviewId: string) => {
      const res = await adminRejectReview({
        path: { review_id: reviewId },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: REVIEWS_QUERY_KEY });
    },
  });
}

export function useReplyReviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ reviewId, reply }: { reviewId: string; reply: string }) => {
      const res = await adminReplyReview({
        path: { review_id: reviewId },
        body: { reply },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: REVIEWS_QUERY_KEY });
    },
  });
}

export function useDeleteReviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (reviewId: string) => {
      await adminDeleteReview({ path: { review_id: reviewId }, throwOnError: true });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: REVIEWS_QUERY_KEY });
    },
  });
}
