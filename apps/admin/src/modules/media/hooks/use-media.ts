"use client";

import {
  type MediaFolder,
  adminDeleteMedia,
  adminListMedia,
  adminUploadMedia,
  parseApiError,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const MEDIA_QUERY_KEY = ["admin", "media"] as const;

export interface MediaListParams {
  folder?: MediaFolder | null;
  q?: string;
  page?: number;
  pageSize?: number;
}

export function useAdminMediaList(params: MediaListParams) {
  return useQuery({
    queryKey: [...MEDIA_QUERY_KEY, params],
    queryFn: async () => {
      const res = await adminListMedia({
        query: {
          folder: params.folder ?? undefined,
          q: params.q?.trim() || undefined,
          page: params.page ?? 1,
          page_size: params.pageSize ?? 24,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export interface UploadMediaInput {
  file: File;
  folder: MediaFolder;
  altText?: string;
}

export function useUploadMediaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UploadMediaInput) => {
      const res = await adminUploadMedia({
        body: {
          file: input.file,
          folder: input.folder,
          alt_text: input.altText?.trim() || undefined,
        },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEDIA_QUERY_KEY });
    },
  });
}

export function useDeleteMediaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (mediaId: string) => {
      try {
        await adminDeleteMedia({
          path: { media_id: mediaId },
          throwOnError: true,
        });
      } catch (err) {
        throw parseApiError(err, "ছবিটি মুছে ফেলা যায়নি");
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEDIA_QUERY_KEY });
    },
  });
}
