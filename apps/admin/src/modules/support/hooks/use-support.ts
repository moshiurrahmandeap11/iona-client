"use client";

import {
  type SupportMessageCreate,
  type SupportThreadAdminUpdate,
  type SupportThreadStatus,
  adminGetSupportThread,
  adminListSupportThreads,
  adminListUsers,
  adminReplySupportThread,
  adminUpdateSupportThread,
} from "@iona/api-client";
import { hasPermission, useCurrentUser } from "@iona/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const SUPPORT_QUERY_KEY = ["admin", "support"] as const;

export function useAdminSupportThreads(params: {
  status?: SupportThreadStatus;
  unassignedOnly: boolean;
  q: string;
  page?: number;
}) {
  return useQuery({
    queryKey: [...SUPPORT_QUERY_KEY, "threads", params],
    refetchInterval: 30_000,
    queryFn: async () => {
      const res = await adminListSupportThreads({
        query: {
          status: params.status ?? undefined,
          unassigned_only: params.unassignedOnly,
          q: params.q.trim() || undefined,
          page: params.page ?? 1,
          page_size: 30,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useAdminSupportThreadDetail(threadId: string | null) {
  return useQuery({
    queryKey: [...SUPPORT_QUERY_KEY, "thread", threadId],
    enabled: Boolean(threadId),
    retry: 1,
    queryFn: async () => {
      const res = await adminGetSupportThread({
        path: { thread_id: threadId! },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useAdminStaffOptions() {
  const user = useCurrentUser();
  const canReadUsers = hasPermission(user, "user:read");
  return useQuery({
    queryKey: ["admin", "staff-options"],
    enabled: canReadUsers,
    staleTime: 60_000,
    queryFn: async () => {
      const res = await adminListUsers({
        query: { status: "active", page: 1, page_size: 50 },
        throwOnError: true,
      });
      return (res.data.items ?? []).filter((u) => u.is_staff);
    },
  });
}

export function useReplySupportThreadMutation(threadId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: SupportMessageCreate) => {
      const res = await adminReplySupportThread({
        path: { thread_id: threadId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...SUPPORT_QUERY_KEY, "threads"] });
      void qc.invalidateQueries({ queryKey: [...SUPPORT_QUERY_KEY, "thread", threadId] });
    },
  });
}

export function useUpdateSupportThreadMutation(threadId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: SupportThreadAdminUpdate) => {
      const res = await adminUpdateSupportThread({
        path: { thread_id: threadId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...SUPPORT_QUERY_KEY, "threads"] });
      void qc.invalidateQueries({ queryKey: [...SUPPORT_QUERY_KEY, "thread", threadId] });
    },
  });
}
