"use client";

import {
  type CartResponse,
  addCartItem,
  applyCartCoupon,
  getCart,
  getErrorMessage,
  removeCartCoupon,
  removeCartItem,
  updateCartItem,
} from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, createContext, createElement, useCallback, useContext, useMemo, useState } from "react";

export const CART_QUERY_KEY = ["cart"] as const;

export function useCart() {
  return useQuery<CartResponse>({
    queryKey: CART_QUERY_KEY,
    queryFn: async () => {
      const { data } = await getCart({ throwOnError: true });
      return data;
    },
    staleTime: 30_000,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const { locale } = useLocale();

  return useMutation({
    mutationFn: async (params: { variantId: string; quantity?: number }) => {
      const { data } = await addCartItem({
        body: { variant_id: params.variantId, quantity: params.quantity ?? 1 },
        throwOnError: true,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(CART_QUERY_KEY, data);
      toast.success(locale === "bn" ? "কার্টে যোগ করা হয়েছে" : "Added to cart");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { itemId: string; quantity: number }) => {
      const { data } = await updateCartItem({
        path: { item_id: params.itemId },
        body: { quantity: params.quantity },
        throwOnError: true,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(CART_QUERY_KEY, data);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  const { locale } = useLocale();

  return useMutation({
    mutationFn: async (itemId: string) => {
      const { data } = await removeCartItem({
        path: { item_id: itemId },
        throwOnError: true,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(CART_QUERY_KEY, data);
      toast.success(locale === "bn" ? "পণ্যটি কার্ট থেকে সরানো হয়েছে" : "Item removed from cart");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useApplyCoupon() {
  const queryClient = useQueryClient();
  const { locale } = useLocale();

  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await applyCartCoupon({
        body: { code: code.trim().toUpperCase() },
        throwOnError: true,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(CART_QUERY_KEY, data);
      if (data.coupon_error) {
        toast.error(data.coupon_error);
      } else {
        toast.success(locale === "bn" ? "কুপন প্রয়োগ হয়েছে" : "Coupon applied");
      }
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useRemoveCoupon() {
  const queryClient = useQueryClient();
  const { locale } = useLocale();

  return useMutation({
    mutationFn: async () => {
      const { data } = await removeCartCoupon({ throwOnError: true });
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(CART_QUERY_KEY, data);
      toast.success(locale === "bn" ? "কুপন সরানো হয়েছে" : "Coupon removed");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

interface CartDrawerContextValue {
  open: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  setOpen: (next: boolean) => void;
}

const CartDrawerContext = createContext<CartDrawerContextValue | undefined>(undefined);

export function CartDrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const openDrawer = useCallback(() => setOpen(true), []);
  const closeDrawer = useCallback(() => setOpen(false), []);

  const value = useMemo<CartDrawerContextValue>(
    () => ({ open, openDrawer, closeDrawer, setOpen }),
    [open, openDrawer, closeDrawer],
  );

  return createElement(CartDrawerContext.Provider, { value }, children);
}

export function useCartDrawer(): CartDrawerContextValue {
  const ctx = useContext(CartDrawerContext);
  if (!ctx) {
    throw new Error("useCartDrawer must be used inside <CartDrawerProvider>");
  }
  return ctx;
}
