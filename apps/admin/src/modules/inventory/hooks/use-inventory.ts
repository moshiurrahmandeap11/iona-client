"use client";

import {
  type InventoryAdjustRequest,
  adminAdjustInventory,
  adminListInventory,
  adminListStockMovements,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const INVENTORY_QUERY_KEY = ["admin", "inventory"] as const;

export function useAdminInventoryList(params: {
  lowStock: boolean;
  search: string;
  page: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: [...INVENTORY_QUERY_KEY, "list", params],
    queryFn: async () => {
      const res = await adminListInventory({
        query: {
          low_stock: params.lowStock,
          search: params.search.trim() || undefined,
          page: params.page,
          page_size: params.pageSize ?? 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useVariantMovements(variantId: string | null, page = 1) {
  return useQuery({
    queryKey: [...INVENTORY_QUERY_KEY, "movements", variantId, page],
    enabled: Boolean(variantId),
    queryFn: async () => {
      const res = await adminListStockMovements({
        path: { variant_id: variantId! },
        query: { page, page_size: 20 },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useAdjustInventoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: InventoryAdjustRequest) => {
      const res = await adminAdjustInventory({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: INVENTORY_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ["admin", "products"] });
    },
  });
}
