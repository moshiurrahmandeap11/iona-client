"use client";

import { type CategoryTreeNode, listCategoriesTree } from "@iona/api-client";
import { useQuery } from "@tanstack/react-query";

export const CATEGORIES_TREE_QUERY_KEY = ["categories", "tree"] as const;

export function useCategoriesTree() {
  return useQuery<CategoryTreeNode[]>({
    queryKey: CATEGORIES_TREE_QUERY_KEY,
    queryFn: async () => {
      const { data } = await listCategoriesTree({ throwOnError: true });
      return data ?? [];
    },
    staleTime: 5 * 60_000,
  });
}
