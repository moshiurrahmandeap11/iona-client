"use client";

import {
  type PageSupportThreadSummary,
  type SupportMessageRead,
  type SupportThreadCreate,
  type SupportThreadDetail,
  createSupportThread,
  getErrorMessage,
  getMySupportThread,
  listMySupportThreads,
  postCustomerSupportMessage,
  streamSSE,
} from "@iona/api-client";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export function useSupportThreads() {
  return useQuery<PageSupportThreadSummary>({
    queryKey: ["support", "threads"],
    queryFn: async () => {
      const { data } = await listMySupportThreads({
        query: { page: 1, page_size: 30 },
        throwOnError: true,
      });
      return data;
    },
    retry: false,
  });
}

export function useSupportThread(threadId: string | null) {
  return useQuery<SupportThreadDetail>({
    queryKey: ["support", "thread", threadId],
    queryFn: async () => {
      const { data } = await getMySupportThread({
        path: { thread_id: threadId as string },
        throwOnError: true,
      });
      return data;
    },
    enabled: Boolean(threadId),
  });
}

export function useCreateSupportThread() {
  const queryClient = useQueryClient();

  return useMutation<SupportThreadDetail, unknown, SupportThreadCreate>({
    mutationFn: async (body) => {
      const { data } = await createSupportThread({ body, throwOnError: true });
      return data;
    },
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: ["support", "threads"] });
      queryClient.setQueryData(["support", "thread", created.id], created);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function usePostSupportMessage(threadId: string | null) {
  const queryClient = useQueryClient();

  return useMutation<SupportMessageRead, unknown, string>({
    mutationFn: async (body) => {
      if (!threadId) throw new Error("No active thread");
      const { data } = await postCustomerSupportMessage({
        path: { thread_id: threadId },
        body: { body },
        throwOnError: true,
      });
      return data;
    },
    onSuccess: (msg) => {
      if (!threadId) return;
      queryClient.setQueryData<SupportThreadDetail>(
        ["support", "thread", threadId],
        (prev) => {
          if (!prev) return prev;
          const exists = (prev.messages ?? []).some((m) => m.id === msg.id);
          if (exists) return prev;
          return { ...prev, messages: [...(prev.messages ?? []), msg] };
        },
      );
      void queryClient.invalidateQueries({ queryKey: ["support", "threads"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useSupportThreadStream(threadId: string | null) {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!threadId) {
      setConnected(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    streamSSE({
      path: `/api/v1/support/threads/${threadId}/stream`,
      method: "GET",
      signal: controller.signal,
      onOpen: () => {
        if (active) setConnected(true);
      },
      onEvent: (event) => {
        if (!active) return;
        if (event.event === "connected") {
          setConnected(true);
        } else if (event.event === "message") {
          const msg = event.data as SupportMessageRead;
          if (!msg?.id) return;
          queryClient.setQueryData<SupportThreadDetail>(
            ["support", "thread", threadId],
            (prev) => {
              if (!prev) return prev;
              const exists = (prev.messages ?? []).some((m) => m.id === msg.id);
              if (exists) return prev;
              return { ...prev, messages: [...(prev.messages ?? []), msg] };
            },
          );
          void queryClient.invalidateQueries({ queryKey: ["support", "threads"] });
        } else if (event.event === "status") {
          const payload = event.data as { status?: string };
          if (payload?.status) {
            queryClient.setQueryData<SupportThreadDetail>(
              ["support", "thread", threadId],
              (prev) => (prev ? { ...prev, status: payload.status! } : prev),
            );
            void queryClient.invalidateQueries({ queryKey: ["support", "threads"] });
          }
        }
      },
      onError: () => {
        if (active) setConnected(false);
      },
    }).catch(() => {
      if (active) setConnected(false);
    });

    return () => {
      active = false;
      setConnected(false);
      controller.abort();
    };
  }, [threadId, queryClient]);

  return { connected };
}
