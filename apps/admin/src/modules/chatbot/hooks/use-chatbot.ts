"use client";

import {
  type KnowledgeDocumentCreateRequest,
  type KnowledgeDocumentUpdateRequest,
  adminCreateChatConversation,
  adminCreateKnowledgeDoc,
  adminDeleteKnowledgeDoc,
  adminListChatLogs,
  adminListKnowledgeDocs,
  adminReindexKnowledge,
  adminUpdateKnowledgeDoc,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const KNOWLEDGE_QUERY_KEY = ["admin", "knowledge"] as const;
export const CHAT_LOGS_QUERY_KEY = ["admin", "chat-logs"] as const;

export function useCreateAdminChatConversationMutation() {
  return useMutation({
    mutationFn: async (title?: string) => {
      const res = await adminCreateChatConversation({
        body: { title: title || "Admin assistant session" },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useKnowledgeDocs(page = 1, type?: string) {
  return useQuery({
    queryKey: [...KNOWLEDGE_QUERY_KEY, page, type],
    queryFn: async () => {
      const res = await adminListKnowledgeDocs({
        query: {
          type: type || undefined,
          page,
          page_size: 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useCreateKnowledgeDocMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: KnowledgeDocumentCreateRequest) => {
      const res = await adminCreateKnowledgeDoc({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KNOWLEDGE_QUERY_KEY });
    },
  });
}

export function useUpdateKnowledgeDocMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: KnowledgeDocumentUpdateRequest;
    }) => {
      const res = await adminUpdateKnowledgeDoc({
        path: { doc_id: id },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KNOWLEDGE_QUERY_KEY });
    },
  });
}

export function useDeleteKnowledgeDocMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await adminDeleteKnowledgeDoc({ path: { doc_id: id }, throwOnError: true });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KNOWLEDGE_QUERY_KEY });
    },
  });
}

export function useReindexKnowledgeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await adminReindexKnowledge({ throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: KNOWLEDGE_QUERY_KEY });
    },
  });
}

export function useChatLogs(flaggedOnly: boolean, page = 1) {
  return useQuery({
    queryKey: [...CHAT_LOGS_QUERY_KEY, flaggedOnly, page],
    retry: 1,
    queryFn: async () => {
      const res = await adminListChatLogs({
        query: {
          flagged_only: flaggedOnly,
          page,
          page_size: 25,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}
