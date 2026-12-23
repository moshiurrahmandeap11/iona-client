"use client";

import {
  type ProductListItem,
  type ProductReviewRead,
  createProductReview,
  deleteMyReview,
  listProductReviews,
  listProducts,
  updateMyReview,
} from "@iona/api-client";
import { useCurrentUser } from "@iona/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReviewFormValues } from "../schemas";

export interface CustomerReviewEntry {
  review: ProductReviewRead;
  product: ProductListItem;
}

/**
 * Fetches catalog products and discovers all approved reviews authored by the
 * signed-in customer via real public review endpoints (no GET /me/reviews exists).
 */
export function useMyReviews() {
  const user = useCurrentUser();

  return useQuery({
    queryKey: ["me", "reviews", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const productsRes = await listProducts({
        query: { page: 1, page_size: 50 },
        throwOnError: true,
      });
      const products = productsRes.data.items ?? [];
      const reviewedProducts = products.filter((p) => p.rating_count > 0);

      const results = await Promise.all(
        reviewedProducts.map(async (product) => {
          try {
            const reviewsRes = await listProductReviews({
              path: { slug: product.slug },
              query: { page: 1, page_size: 50 },
              throwOnError: true,
            });
            return (reviewsRes.data.items ?? [])
              .filter((r) => r.user_id === user?.id)
              .map((review) => ({ review, product }));
          } catch {
            return [] as CustomerReviewEntry[];
          }
        }),
      );

      return {
        reviews: results.flat(),
        catalogProducts: products,
      };
    },
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { slug: string; values: ReviewFormValues }) => {
      const res = await createProductReview({
        path: { slug: params.slug },
        body: {
          rating: params.values.rating,
          title: params.values.title?.trim() || null,
          comment: params.values.comment.trim(),
        },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "reviews"] });
    },
  });
}

export function useUpdateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { reviewId: string; values: ReviewFormValues }) => {
      const res = await updateMyReview({
        path: { review_id: params.reviewId },
        body: {
          rating: params.values.rating,
          title: params.values.title?.trim() || null,
          comment: params.values.comment.trim(),
        },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "reviews"] });
    },
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reviewId: string) => {
      await deleteMyReview({
        path: { review_id: reviewId },
        throwOnError: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "reviews"] });
    },
  });
}
