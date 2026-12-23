"use client";

import {
  type ShipmentEventCreateRequest,
  type ShipmentUpdateRequest,
  type ShippingZoneCreateRequest,
  type ShippingZoneUpdateRequest,
  adminAddShipmentEvent,
  adminCreateShippingZone,
  adminDeleteShippingZone,
  adminListShipments,
  adminListShippingZones,
  adminUpdateShipment,
  adminUpdateShippingZone,
  getErrorMessage,
} from "@iona/api-client";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const SHIPPING_KEYS = {
  shipments: (params: { status?: string; courier_name?: string; page: number }) =>
    ["admin", "shipments", params] as const,
  zones: ["admin", "shipping-zones"] as const,
};

export function useShipmentsList(params: {
  status?: string;
  courier_name?: string;
  page: number;
}) {
  return useQuery({
    queryKey: SHIPPING_KEYS.shipments(params),
    queryFn: async () => {
      const res = await adminListShipments({
        query: {
          status: params.status || undefined,
          courier_name: params.courier_name || undefined,
          page: params.page,
          page_size: 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useUpdateShipment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      shipmentId,
      body,
    }: {
      shipmentId: string;
      body: ShipmentUpdateRequest;
    }) => {
      const res = await adminUpdateShipment({
        path: { shipment_id: shipmentId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "shipments"] });
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      toast.success("শিপমেন্ট আপডেট হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "শিপমেন্ট আপডেট করা যায়নি"));
    },
  });
}

export function useAddShipmentEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      shipmentId,
      body,
    }: {
      shipmentId: string;
      body: ShipmentEventCreateRequest;
    }) => {
      const res = await adminAddShipmentEvent({
        path: { shipment_id: shipmentId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "shipments"] });
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      toast.success("ট্র্যাকিং ইভেন্ট যোগ হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "ইভেন্ট যোগ করা যায়নি"));
    },
  });
}

export function useShippingZones() {
  return useQuery({
    queryKey: SHIPPING_KEYS.zones,
    queryFn: async () => {
      const res = await adminListShippingZones({ throwOnError: true });
      return res.data;
    },
  });
}

export function useCreateShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: ShippingZoneCreateRequest) => {
      const res = await adminCreateShippingZone({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SHIPPING_KEYS.zones });
      toast.success("নতুন ডেলিভারি জোন তৈরি হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "জোন তৈরি করা যায়নি"));
    },
  });
}

export function useUpdateShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      zoneId,
      body,
    }: {
      zoneId: string;
      body: ShippingZoneUpdateRequest;
    }) => {
      const res = await adminUpdateShippingZone({
        path: { zone_id: zoneId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SHIPPING_KEYS.zones });
      toast.success("ডেলিভারি জোন আপডেট হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "জোন আপডেট করা যায়নি"));
    },
  });
}

export function useDeleteShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (zoneId: string) => {
      await adminDeleteShippingZone({ path: { zone_id: zoneId }, throwOnError: true });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SHIPPING_KEYS.zones });
      toast.success("ডেলিভারি জোন মুছে ফেলা হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "জোন মুছে ফেলা যায়নি"));
    },
  });
}
