"use client";

import {
  type SupportMessageRead,
  type SupportThreadDetail,
  createSupportThread,
  getMySupportThread,
  listMySupportThreads,
  postCustomerSupportMessage,
  streamSSE,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { CreateSupportThreadValues } from "../schemas";

export function useMySupportThreads(page: number, pageSize = 15) {
  return useQuery({
    queryKey: ["support", "threads", { page, page_size: pageSize }],
    queryFn: async () => {
      const res = await listMySupportThreads({
        query: { page, page_size: pageSize },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useSupportThreadDetail(threadId: string) {
  return useQuery({
    queryKey: ["support", "thread", threadId],
    enabled: Boolean(threadId),
    queryFn: async () => {
      const res = await getMySupportThread({
        path: { thread_id: threadId },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useCreateSupportThread() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: CreateSupportThreadValues) => {
      const res = await createSupportThread({
        body: {
          subject: values.subject.trim(),
          order_number: values.order_number?.trim() || null,
          message: values.message.trim(),
        },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support", "threads"] });
    },
  });
}

export function useSendSupportMessage(threadId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: string) => {
      const res = await postCustomerSupportMessage({
        path: { thread_id: threadId },
        body: { body: body.trim() },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: (message) => {
      queryClient.setQueryData<SupportThreadDetail | undefined>(
        ["support", "thread", threadId],
        (prev) => {
          if (!prev) return prev;
          const existing = prev.messages ?? [];
          if (existing.some((m) => m.id === message.id)) return prev;
          return {
            ...prev,
            last_message_at: message.created_at,
            messages: [...existing, message],
          };
        },
      );
      queryClient.invalidateQueries({ queryKey: ["support", "threads"] });
    },
  });
}

/**
 * Subscribes to live SSE updates for a customer support thread via fetch+ReadableStream.
 */
export function useSupportThreadStream(threadId: string, enabled = true) {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled || !threadId) return;

    const controller = new AbortController();

    streamSSE({
      path: `/api/v1/support/threads/${encodeURIComponent(threadId)}/stream`,
      method: "GET",
      signal: controller.signal,
      onOpen: () => setConnected(true),
      onEvent: (evt) => {
        if (evt.event === "message" || evt.event === "new_message") {
          const payload = evt.data as Partial<SupportMessageRead> | undefined;
          if (payload?.id && payload?.body) {
            queryClient.setQueryData<SupportThreadDetail | undefined>(
              ["support", "thread", threadId],
              (prev) => {
                if (!prev) return prev;
                const existing = prev.messages ?? [];
                if (existing.some((m) => m.id === payload.id)) return prev;
                return {
                  ...prev,
                  last_message_at: payload.created_at || prev.last_message_at,
                  messages: [...existing, payload as SupportMessageRead],
                };
              },
            );
          } else {
            queryClient.invalidateQueries({ queryKey: ["support", "thread", threadId] });
          }
        } else if (evt.event === "status" || evt.event === "thread_updated") {
          const payload = evt.data as { status?: string } | undefined;
          if (payload?.status) {
            queryClient.setQueryData<SupportThreadDetail | undefined>(
              ["support", "thread", threadId],
              (prev) => (prev ? { ...prev, status: payload.status as string } : prev),
            );
          }
          queryClient.invalidateQueries({ queryKey: ["support", "threads"] });
        }
      },
      onError: () => {
        setConnected(false);
      },
    })
      .catch(() => {
        setConnected(false);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setConnected(false);
        }
      });

    return () => {
      controller.abort();
      setConnected(false);
    };
  }, [threadId, enabled, queryClient]);

  return { connected };
}
