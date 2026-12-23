"use client";

import {
  getCustomerChatConversation,
  listMyChatConversations,
} from "@iona/api-client";
import { useQuery } from "@tanstack/react-query";

export function useMyChatConversations(page: number, pageSize = 15) {
  return useQuery({
    queryKey: ["me", "chats", { page, page_size: pageSize }],
    queryFn: async () => {
      const res = await listMyChatConversations({
        query: { page, page_size: pageSize },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useChatConversationDetail(conversationId: string | null) {
  return useQuery({
    queryKey: ["me", "chat", conversationId],
    enabled: Boolean(conversationId),
    queryFn: async () => {
      const res = await getCustomerChatConversation({
        path: { conversation_id: conversationId as string },
        throwOnError: true,
      });
      return res.data;
    },
  });
}
