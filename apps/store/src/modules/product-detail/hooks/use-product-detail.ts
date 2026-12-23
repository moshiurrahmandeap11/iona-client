"use client";

import {
  type ProductDetailResponse,
  type ProductListItem,
  addToMyWishlist,
  getErrorMessage,
  getMyWishlist,
  getProductBySlug,
  getRelatedProducts,
  removeFromMyWishlist,
} from "@iona/api-client";
import { useLocale, useSession } from "@iona/auth";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useProductDetail(slug: string) {
  return useQuery<ProductDetailResponse>({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data } = await getProductBySlug({
        path: { slug },
        throwOnError: true,
      });
      return data;
    },
    enabled: Boolean(slug),
  });
}

export function useRelatedProducts(slug: string) {
  return useQuery<ProductListItem[]>({
    queryKey: ["product-related", slug],
    queryFn: async () => {
      const { data } = await getRelatedProducts({
        path: { slug },
        query: { limit: 4 },
        throwOnError: true,
      });
      return data ?? [];
    },
    enabled: Boolean(slug),
  });
}

export const WISHLIST_QUERY_KEY = ["wishlist"] as const;

export function useWishlistIds() {
  const { isAuthenticated } = useSession();

  return useQuery<Set<string>>({
    queryKey: WISHLIST_QUERY_KEY,
    queryFn: async () => {
      const { data } = await getMyWishlist({ throwOnError: true });
      return new Set((data.items ?? []).map((item) => item.product_id));
    },
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const { locale } = useLocale();

  return useMutation({
    mutationFn: async (params: { productId: string; isWishlisted: boolean }) => {
      if (params.isWishlisted) {
        await removeFromMyWishlist({
          path: { product_id: params.productId },
          throwOnError: true,
        });
        return false;
      }
      await addToMyWishlist({
        body: { product_id: params.productId },
        throwOnError: true,
      });
      return true;
    },
    onSuccess: (added) => {
      void queryClient.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
      toast.success(
        added
          ? locale === "bn"
            ? "পছন্দের তালিকায় যোগ হয়েছে"
            : "Saved to wishlist"
          : locale === "bn"
            ? "পছন্দের তালিকা থেকে সরানো হয়েছে"
            : "Removed from wishlist",
      );
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}
