"use client";

import {
  getMyWishlist,
  listProducts,
  removeFromMyWishlist,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useWishlistWithProducts() {
  const wishlistQuery = useQuery({
    queryKey: ["me", "wishlist"],
    queryFn: async () => {
      const res = await getMyWishlist({ throwOnError: true });
      return res.data;
    },
  });

  const productsQuery = useQuery({
    queryKey: ["public", "products", { page_size: 100 }],
    enabled: Boolean(wishlistQuery.data && wishlistQuery.data.items.length > 0),
    staleTime: 60_000,
    queryFn: async () => {
      const res = await listProducts({
        query: { page: 1, page_size: 100 },
        throwOnError: true,
      });
      return res.data;
    },
  });

  const productMap = new Map(
    (productsQuery.data?.items ?? []).map((p) => [p.id, p]),
  );

  const items = (wishlistQuery.data?.items ?? []).map((entry) => ({
    ...entry,
    product: productMap.get(entry.product_id) ?? null,
  }));

  return {
    items,
    total: wishlistQuery.data?.total ?? 0,
    isLoading:
      wishlistQuery.isLoading ||
      (Boolean(wishlistQuery.data?.items.length) && productsQuery.isLoading),
    isError: wishlistQuery.isError,
    refetch: wishlistQuery.refetch,
  };
}

export function useRemoveFromWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      await removeFromMyWishlist({
        path: { product_id: productId },
        throwOnError: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me", "wishlist"] });
    },
  });
}
