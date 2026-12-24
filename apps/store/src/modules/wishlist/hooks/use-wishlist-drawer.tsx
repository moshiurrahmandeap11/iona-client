"use client";

import { getErrorMessage, getMyWishlist, listProducts, removeFromMyWishlist } from "@iona/api-client";
import { useLocale, useSession } from "@iona/auth";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, createContext, useCallback, useContext, useState } from "react";
import { WISHLIST_QUERY_KEY } from "@/modules/product-detail/hooks/use-product-detail";

interface WishlistDrawerContextValue {
  open: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  setOpen: (next: boolean) => void;
}

const WishlistDrawerContext = createContext<WishlistDrawerContextValue | undefined>(undefined);

export function WishlistDrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openDrawer = useCallback(() => setOpen(true), []);
  const closeDrawer = useCallback(() => setOpen(false), []);

  return (
    <WishlistDrawerContext.Provider value={{ open, openDrawer, closeDrawer, setOpen }}>
      {children}
    </WishlistDrawerContext.Provider>
  );
}

export function useWishlistDrawer(): WishlistDrawerContextValue {
  const ctx = useContext(WishlistDrawerContext);
  if (!ctx) {
    throw new Error("useWishlistDrawer must be used inside <WishlistDrawerProvider>");
  }
  return ctx;
}

export function useStoreWishlist(enabled: boolean) {
  const { isAuthenticated } = useSession();

  const wishlistQuery = useQuery({
    queryKey: WISHLIST_QUERY_KEY,
    enabled: isAuthenticated && enabled,
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await getMyWishlist({ throwOnError: true });
      return data;
    },
  });

  const productsQuery = useQuery({
    queryKey: ["public", "products", { page_size: 100 }],
    enabled: isAuthenticated && enabled && Boolean(wishlistQuery.data?.items?.length),
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await listProducts({
        query: { page: 1, page_size: 100 },
        throwOnError: true,
      });
      return data;
    },
  });

  const productMap = new Map((productsQuery.data?.items ?? []).map((p) => [p.id, p]));

  const items = (wishlistQuery.data?.items ?? []).map((entry) => ({
    ...entry,
    product: productMap.get(entry.product_id) ?? null,
  }));

  return {
    items,
    total: wishlistQuery.data?.total ?? 0,
    isLoading:
      wishlistQuery.isLoading ||
      (Boolean(wishlistQuery.data?.items?.length) && productsQuery.isLoading),
    isError: wishlistQuery.isError,
    refetch: wishlistQuery.refetch,
  };
}

export function useRemoveWishlistItem() {
  const queryClient = useQueryClient();
  const { locale } = useLocale();

  return useMutation({
    mutationFn: async (productId: string) => {
      await removeFromMyWishlist({
        path: { product_id: productId },
        throwOnError: true,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
      toast.success(
        locale === "bn" ? "পছন্দের তালিকা থেকে সরানো হয়েছে" : "Removed from wishlist",
      );
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}
