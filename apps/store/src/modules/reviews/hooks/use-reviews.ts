"use client";

import {
  type ProductReviewsResponse,
  createProductReview,
  getErrorMessage,
  listProductReviews,
  markReviewHelpful,
} from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useProductReviews(params: {
  slug: string;
  rating?: number;
  verified?: boolean;
  page?: number;
  pageSize?: number;
}) {
  return useQuery<ProductReviewsResponse>({
    queryKey: ["product-reviews", params.slug, params.rating, params.verified, params.page],
    queryFn: async () => {
      const { data } = await listProductReviews({
        path: { slug: params.slug },
        query: {
          rating: params.rating,
          verified: params.verified,
          page: params.page ?? 1,
          page_size: params.pageSize ?? 10,
        },
        throwOnError: true,
      });
      return data;
    },
    enabled: Boolean(params.slug),
  });
}

export function useCreateProductReview(slug: string) {
  const queryClient = useQueryClient();
  const { locale } = useLocale();

  return useMutation({
    mutationFn: async (body: { rating: number; title?: string; comment: string }) => {
      const { data } = await createProductReview({
        path: { slug },
        body: {
          rating: body.rating,
          title: body.title?.trim() || null,
          comment: body.comment.trim(),
        },
        throwOnError: true,
      });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-reviews", slug] });
      toast.success(
        locale === "bn"
          ? "আপনার রিভিউ জমা হয়েছে! অনুমোদনের পর এটি দেখা যাবে।"
          : "Review submitted! It will appear once approved.",
      );
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useMarkReviewHelpful(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reviewId: string) => {
      const { data } = await markReviewHelpful({
        path: { review_id: reviewId },
        throwOnError: true,
      });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-reviews", slug] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}
