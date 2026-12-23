"use client";

import {
  type AddressResponse,
  type CheckoutQuoteRequest,
  type CheckoutQuoteResponse,
  type CheckoutSubmitRequest,
  type CheckoutSubmitResponse,
  type PaymentMethodsResponse,
  type ShippingZoneRead,
  checkoutQuote,
  checkoutSubmit,
  getPaymentMethods,
  listMyAddresses,
  listShippingZones,
} from "@iona/api-client";
import { useSession } from "@iona/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CART_QUERY_KEY } from "@/modules/cart";

export function useShippingZones() {
  return useQuery<ShippingZoneRead[]>({
    queryKey: ["shipping-zones"],
    queryFn: async () => {
      const { data } = await listShippingZones({ throwOnError: true });
      return data ?? [];
    },
    staleTime: 5 * 60_000,
  });
}

export function usePaymentMethods() {
  return useQuery<PaymentMethodsResponse>({
    queryKey: ["payment-methods"],
    queryFn: async () => {
      const { data } = await getPaymentMethods({ throwOnError: true });
      return data;
    },
    staleTime: 5 * 60_000,
  });
}

export function useSavedAddresses() {
  const { isAuthenticated } = useSession();
  return useQuery<AddressResponse[]>({
    queryKey: ["me", "addresses"],
    queryFn: async () => {
      const { data } = await listMyAddresses({ throwOnError: true });
      return data ?? [];
    },
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useCheckoutQuote(params: {
  shippingZoneId?: string;
  district?: string;
  couponCode?: string | null;
  paymentMethod: "cod_with_advance" | "bkash_full";
  customerPhone?: string;
  enabled: boolean;
}) {
  return useQuery<CheckoutQuoteResponse>({
    queryKey: [
      "checkout",
      "quote",
      params.shippingZoneId,
      params.district,
      params.couponCode,
      params.paymentMethod,
    ],
    queryFn: async () => {
      const body: CheckoutQuoteRequest = {
        shipping_zone_id: params.shippingZoneId || null,
        district: params.district || null,
        coupon_code: params.couponCode || null,
        payment_method: params.paymentMethod,
        customer_phone: params.customerPhone || null,
      };
      const { data } = await checkoutQuote({ body, throwOnError: true });
      return data;
    },
    enabled: params.enabled && Boolean(params.shippingZoneId || params.district),
    staleTime: 15_000,
  });
}

export function useSubmitCheckout() {
  const queryClient = useQueryClient();

  return useMutation<
    CheckoutSubmitResponse,
    unknown,
    { body: CheckoutSubmitRequest; idempotencyKey: string }
  >({
    mutationFn: async ({ body, idempotencyKey }) => {
      const { data } = await checkoutSubmit({
        body,
        headers: { "Idempotency-Key": idempotencyKey },
        throwOnError: true,
      });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
}
