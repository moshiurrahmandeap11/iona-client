"use client";

import {
  createMyAddress,
  deleteMyAddress,
  listMyAddresses,
  setDefaultAddress,
  updateMyAddress,
} from "@iona/api-client";
import { normalizeBdPhone } from "@iona/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AddressFormValues } from "../schemas";

const ADDRESSES_KEY = ["me", "addresses"] as const;

export function useMyAddresses() {
  return useQuery({
    queryKey: ADDRESSES_KEY,
    queryFn: async () => {
      const res = await listMyAddresses({ throwOnError: true });
      return res.data;
    },
  });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: AddressFormValues) => {
      const res = await createMyAddress({
        body: {
          label: values.label.trim(),
          recipient_name: values.recipient_name.trim(),
          phone: normalizeBdPhone(values.phone),
          division: values.division.trim(),
          district: values.district.trim(),
          area: values.area.trim(),
          address_line: values.address_line.trim(),
          landmark: values.landmark?.trim() || null,
          is_default: values.is_default,
        },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY });
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; values: AddressFormValues }) => {
      const res = await updateMyAddress({
        path: { address_id: params.id },
        body: {
          label: params.values.label.trim(),
          recipient_name: params.values.recipient_name.trim(),
          phone: normalizeBdPhone(params.values.phone),
          division: params.values.division.trim(),
          district: params.values.district.trim(),
          area: params.values.area.trim(),
          address_line: params.values.address_line.trim(),
          landmark: params.values.landmark?.trim() || null,
          is_default: params.values.is_default,
        },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY });
    },
  });
}

export function useSetDefaultAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (addressId: string) => {
      const res = await setDefaultAddress({
        path: { address_id: addressId },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY });
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (addressId: string) => {
      await deleteMyAddress({
        path: { address_id: addressId },
        throwOnError: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY });
    },
  });
}
