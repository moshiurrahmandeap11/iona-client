"use client";

import {
  type AdminBulkStatusRequest,
  type AdminManualOrderCreateRequest,
  type AdminOrderPatchRequest,
  type AdminOrderStatusRequest,
  type ShipOrderRequest,
  adminBulkUpdateOrderStatus,
  adminCancelOrder,
  adminCreateManualOrder,
  adminExportOrdersCsv,
  adminGetOrder,
  adminListOrders,
  adminListPayments,
  adminListProducts,
  adminListShipments,
  adminListShippingZones,
  adminLogOrderContact,
  adminPatchOrder,
  adminShipOrder,
  adminUpdateOrderStatus,
  getErrorMessage,
  getProductBySlug,
  getPublicSettings,
} from "@iona/api-client";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const ORDERS_KEYS = {
  all: ["admin", "orders"] as const,
  list: (params: OrderListParams) => [...ORDERS_KEYS.all, "list", params] as const,
  detail: (id: string) => [...ORDERS_KEYS.all, "detail", id] as const,
  payments: (id: string) => [...ORDERS_KEYS.all, "payments", id] as const,
  shipments: (id: string) => [...ORDERS_KEYS.all, "shipments", id] as const,
};

export interface OrderListParams {
  search?: string;
  status?: string;
  payment_status?: string;
  source?: string;
  created_from?: string;
  created_to?: string;
  page?: number;
  page_size?: number;
}

export function useOrdersList(params: OrderListParams) {
  return useQuery({
    queryKey: ORDERS_KEYS.list(params),
    queryFn: async () => {
      const res = await adminListOrders({
        query: {
          search: params.search || undefined,
          status: params.status || undefined,
          payment_status: params.payment_status || undefined,
          source: params.source || undefined,
          created_from: params.created_from || undefined,
          created_to: params.created_to || undefined,
          page: params.page ?? 1,
          page_size: params.page_size ?? 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useOrderDetail(orderId: string) {
  return useQuery({
    queryKey: ORDERS_KEYS.detail(orderId),
    queryFn: async () => {
      const res = await adminGetOrder({
        path: { order_id: orderId },
        throwOnError: true,
      });
      return res.data;
    },
    enabled: Boolean(orderId),
  });
}

export function useOrderPayments(orderId: string) {
  return useQuery({
    queryKey: ORDERS_KEYS.payments(orderId),
    queryFn: async () => {
      const res = await adminListPayments({
        query: { order_id: orderId, page: 1, page_size: 20 },
        throwOnError: true,
      });
      return res.data.items;
    },
    enabled: Boolean(orderId),
  });
}

export function useOrderShipments(orderId: string) {
  return useQuery({
    queryKey: ORDERS_KEYS.shipments(orderId),
    queryFn: async () => {
      const res = await adminListShipments({
        query: { order_id: orderId, page: 1, page_size: 20 },
        throwOnError: true,
      });
      return res.data.items;
    },
    enabled: Boolean(orderId),
  });
}

export function usePublicStoreSettings() {
  return useQuery({
    queryKey: ["public", "settings"],
    queryFn: async () => {
      const res = await getPublicSettings({ throwOnError: true });
      return res.data.settings;
    },
    staleTime: 300_000,
  });
}

export function useShippingZonesForOrder() {
  return useQuery({
    queryKey: ["admin", "shipping-zones"],
    queryFn: async () => {
      const res = await adminListShippingZones({ throwOnError: true });
      return res.data;
    },
  });
}

export function useCatalogProductsSearch(search: string) {
  return useQuery({
    queryKey: ["admin", "catalog-picker", search],
    queryFn: async () => {
      const res = await adminListProducts({
        query: { q: search || undefined, page: 1, page_size: 12 },
        throwOnError: true,
      });
      return res.data.items;
    },
  });
}

export function useProductDetailBySlug(slug: string | null) {
  return useQuery({
    queryKey: ["admin", "product-detail-slug", slug],
    queryFn: async () => {
      const res = await getProductBySlug({
        path: { slug: slug! },
        throwOnError: true,
      });
      return res.data;
    },
    enabled: Boolean(slug),
  });
}

export function useCreateManualOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: AdminManualOrderCreateRequest) => {
      const res = await adminCreateManualOrder({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ORDERS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success("ম্যানুয়াল অর্ডার সফলভাবে তৈরি হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "অর্ডার তৈরি করা যায়নি"));
    },
  });
}

export function useUpdateOrderStatus(orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: AdminOrderStatusRequest) => {
      const res = await adminUpdateOrderStatus({
        path: { order_id: orderId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ORDERS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success("অর্ডারের স্ট্যাটাস আপডেট হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "স্ট্যাটাস আপডেট করা যায়নি"));
    },
  });
}

export function useCancelOrder(orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (note: string) => {
      const res = await adminCancelOrder({
        path: { order_id: orderId },
        body: { note },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ORDERS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success("অর্ডার বাতিল করা হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "অর্ডার বাতিল করা যায়নি"));
    },
  });
}

export function usePatchOrder(orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: AdminOrderPatchRequest) => {
      const res = await adminPatchOrder({
        path: { order_id: orderId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ORDERS_KEYS.detail(orderId) });
      toast.success("নোট সংরক্ষণ করা হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "নোট সংরক্ষণ করা যায়নি"));
    },
  });
}

export function useLogOrderContact(orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (note: string) => {
      const res = await adminLogOrderContact({
        path: { order_id: orderId },
        body: { note },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ORDERS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "payments"] });
      toast.success("যোগাযোগের নোট সংরক্ষণ হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "যোগাযোগের নোট রাখা যায়নি"));
    },
  });
}

export function useShipOrder(orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: ShipOrderRequest) => {
      const res = await adminShipOrder({
        path: { order_id: orderId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ORDERS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "shipments"] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success("কুরিয়ার শিপমেন্ট তৈরি হয়েছে ও অর্ডার পাঠানো হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "শিপমেন্ট তৈরি করা যায়নি"));
    },
  });
}

export function useBulkUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: AdminBulkStatusRequest) => {
      const res = await adminBulkUpdateOrderStatus({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ORDERS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      if (res.failed.length > 0) {
        toast.warning(
          `${res.updated.length} টি আপডেট হয়েছে, ${res.failed.length} টি ব্যর্থ হয়েছে`,
        );
      } else {
        toast.success(`${res.updated.length} টি অর্ডারের স্ট্যাটাস আপডেট হয়েছে`);
      }
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "বাল্ক আপডেট করা যায়নি"));
    },
  });
}

export async function downloadOrdersCsv(filters: {
  status?: string;
  payment_status?: string;
  source?: string;
}) {
  try {
    const res = await adminExportOrdersCsv({
      query: {
        status: filters.status || undefined,
        payment_status: filters.payment_status || undefined,
        source: filters.source || undefined,
      },
      responseType: "blob",
      throwOnError: true,
    });
    const blob =
      res.data instanceof Blob
        ? res.data
        : new Blob([String(res.data ?? "")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `iona-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success("CSV ডাউনলোড শুরু হয়েছে");
  } catch (err) {
    toast.error(getErrorMessage(err, "CSV এক্সপোর্ট করা যায়নি"));
  }
}
