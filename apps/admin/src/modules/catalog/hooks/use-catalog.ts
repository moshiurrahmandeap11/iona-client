"use client";

import {
  type BulkProductAction,
  type CategoryCreate,
  type CategoryReorderItem,
  type CategorySummary,
  type CategoryTreeNode,
  type CategoryUpdate,
  type ProductCreate,
  type ProductImageInput,
  type ProductOptionInput,
  type ProductSort,
  type ProductStatus,
  type ProductUpdate,
  type ProductVariantUpdate,
  adminBulkProducts,
  adminCreateCategory,
  adminCreateProduct,
  adminDeleteCategory,
  adminDeleteProduct,
  adminDuplicateProduct,
  adminGetProduct,
  adminListCategories,
  adminListProducts,
  adminPublishProduct,
  adminReorderCategories,
  adminReplaceProductImages,
  adminReplaceProductOptions,
  adminUnpublishProduct,
  adminUpdateCategory,
  adminUpdateProduct,
  adminUpdateVariant,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { buildCategoryTreeFromFlat, isTreeNodeList } from "../utils";

export const CATEGORIES_QUERY_KEY = ["admin", "categories"] as const;
export const PRODUCTS_QUERY_KEY = ["admin", "products"] as const;

export function useAdminCategoriesTree() {
  return useQuery({
    queryKey: [...CATEGORIES_QUERY_KEY, "tree"],
    queryFn: async (): Promise<CategoryTreeNode[]> => {
      const res = await adminListCategories({
        query: { tree: true },
        throwOnError: true,
      });
      const raw = res.data as Array<CategoryTreeNode> | Array<CategorySummary>;
      return isTreeNodeList(raw) ? raw : buildCategoryTreeFromFlat(raw);
    },
  });
}

export function useCreateCategoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CategoryCreate) => {
      const res = await adminCreateCategory({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
    },
  });
}

export function useUpdateCategoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: CategoryUpdate }) => {
      const res = await adminUpdateCategory({
        path: { category_id: id },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
    },
  });
}

export function useReorderCategoriesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (items: CategoryReorderItem[]) => {
      const res = await adminReorderCategories({
        body: { items },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
    },
  });
}

export function useDeleteCategoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await adminDeleteCategory({ path: { category_id: id }, throwOnError: true });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
    },
  });
}

export interface ProductListParams {
  q?: string;
  categoryId?: string;
  status?: ProductStatus;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
}

export function useAdminProductsList(params: ProductListParams) {
  return useQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, "list", params],
    queryFn: async () => {
      const res = await adminListProducts({
        query: {
          q: params.q?.trim() || undefined,
          category_id: params.categoryId || undefined,
          status: params.status || undefined,
          sort: params.sort ?? "newest",
          page: params.page ?? 1,
          page_size: params.pageSize ?? 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useAdminProductDetail(productId?: string) {
  return useQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, "detail", productId],
    enabled: Boolean(productId),
    queryFn: async () => {
      const res = await adminGetProduct({
        path: { product_id: productId! },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useCreateProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: ProductCreate) => {
      const res = await adminCreateProduct({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}

export function useUpdateProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: ProductUpdate }) => {
      const res = await adminUpdateProduct({
        path: { product_id: id },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: [...PRODUCTS_QUERY_KEY, "detail", vars.id] });
    },
  });
}

export function useTogglePublishProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, publish }: { id: string; publish: boolean }) => {
      if (publish) {
        const res = await adminPublishProduct({ path: { product_id: id }, throwOnError: true });
        return res.data;
      }
      const res = await adminUnpublishProduct({ path: { product_id: id }, throwOnError: true });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: [...PRODUCTS_QUERY_KEY, "detail", vars.id] });
    },
  });
}

export function useDuplicateProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await adminDuplicateProduct({ path: { product_id: id }, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}

export function useDeleteProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await adminDeleteProduct({ path: { product_id: id }, throwOnError: true });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}

export function useBulkProductsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productIds,
      action,
    }: {
      productIds: string[];
      action: BulkProductAction;
    }) => {
      const res = await adminBulkProducts({
        body: { product_ids: productIds, action },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}

export function useReplaceProductOptionsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      options,
    }: {
      productId: string;
      options: ProductOptionInput[];
    }) => {
      const res = await adminReplaceProductOptions({
        path: { product_id: productId },
        body: { options },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: [...PRODUCTS_QUERY_KEY, "detail", vars.productId] });
      void qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}

export function useReplaceProductImagesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      images,
    }: {
      productId: string;
      images: ProductImageInput[];
    }) => {
      const res = await adminReplaceProductImages({
        path: { product_id: productId },
        body: { images },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: [...PRODUCTS_QUERY_KEY, "detail", vars.productId] });
      void qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}

export function useUpdateVariantMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      variantId,
      body,
    }: {
      productId: string;
      variantId: string;
      body: ProductVariantUpdate;
    }) => {
      const res = await adminUpdateVariant({
        path: { variant_id: variantId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: [...PRODUCTS_QUERY_KEY, "detail", vars.productId] });
      void qc.invalidateQueries({ queryKey: ["admin", "inventory"] });
    },
  });
}
