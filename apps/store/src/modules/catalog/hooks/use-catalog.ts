"use client";

import {
  type CategoryDetailResponse,
  type PageProductListItem,
  type ProductFiltersResponse,
  type ProductSort,
  getCategoryBySlug,
  getProductFilters,
  listProducts,
} from "@iona/api-client";
import { useQuery } from "@tanstack/react-query";

export interface CatalogQueryParams {
  category?: string;
  q?: string;
  min_price?: number;
  max_price?: number;
  size?: string;
  color?: string;
  in_stock?: boolean;
  featured?: boolean;
  sort?: ProductSort;
  page?: number;
  page_size?: number;
}

export function useProducts(params: CatalogQueryParams) {
  return useQuery<PageProductListItem>({
    queryKey: ["products", params],
    queryFn: async () => {
      const { data } = await listProducts({
        query: {
          category: params.category || undefined,
          q: params.q || undefined,
          min_price: params.min_price,
          max_price: params.max_price,
          size: params.size || undefined,
          color: params.color || undefined,
          in_stock: params.in_stock,
          featured: params.featured,
          sort: params.sort ?? "newest",
          page: params.page ?? 1,
          page_size: params.page_size ?? 12,
        },
        throwOnError: true,
      });
      return data;
    },
    staleTime: 30_000,
  });
}

export function useProductFilters(category?: string) {
  return useQuery<ProductFiltersResponse>({
    queryKey: ["products", "filters", category ?? "all"],
    queryFn: async () => {
      const { data } = await getProductFilters({
        query: category ? { category } : undefined,
        throwOnError: true,
      });
      return data;
    },
    staleTime: 60_000,
  });
}

export function useCategoryBySlug(slug?: string) {
  return useQuery<CategoryDetailResponse>({
    queryKey: ["categories", slug],
    queryFn: async () => {
      const { data } = await getCategoryBySlug({
        path: { slug: slug as string },
        throwOnError: true,
      });
      return data;
    },
    enabled: Boolean(slug),
    staleTime: 5 * 60_000,
  });
}
