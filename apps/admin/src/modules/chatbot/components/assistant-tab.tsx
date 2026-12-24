"use client";

import { apiClient, getErrorMessage, streamSSE } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { Button, Card, MarkdownText, Textarea, toast } from "@iona/ui";
import { cn, formatDate, pickLang } from "@iona/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Loader2, MessageSquare, Plus, Send, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCreateAdminChatConversationMutation } from "../hooks/use-chatbot";

interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  statusStep?: string;
  error?: string;
}

interface ConversationSummary {
  id: string;
  title: string | null;
  last_message_at: string;
  created_at: string;
}

interface ConversationPage {
  items: ConversationSummary[];
  total: number;
}

interface ServerMessage {
  id: string;
  role: "user" | "assistant" | "tool" | "system";
  content: string;
}

const ADMIN_CHAT_HISTORY_KEY = ["admin", "chat", "conversations"] as const;

export function AdminAssistantTab() {
  const { locale } = useLocale();
  const queryClient = useQueryClient();
  const createConvMutation = useCreateAdminChatConversationMutation();

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const historyQuery = useQuery({
    queryKey: ADMIN_CHAT_HISTORY_KEY,
    queryFn: async () => {
      const res = await apiClient.get<ConversationPage>(
        "/api/v1/admin/chat/conversations?page=1&page_size=40",
      );
      return res.data.items ?? [];
    },
    staleTime: 15_000,
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  async function selectConversation(id: string) {
    if (isStreaming || id === conversationId) return;
    setLoadingHistory(true);
    try {
      const res = await apiClient.get<ServerMessage[]>(
        `/api/v1/admin/chat/conversations/${id}/messages`,
      );
      setConversationId(id);
      setMessages(
        (res.data ?? [])
          .filter((m) => m.role === "user" || m.role === "assistant")
          .map((m) => ({
            id: m.id,
            role: m.role as "user" | "assistant",
            content: m.content,
          })),
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoadingHistory(false);
    }
  }

  async function handleDeleteConversation(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await apiClient.delete(`/api/v1/admin/chat/conversations/${id}`);
      if (conversationId === id) {
        resetChat();
      }
      await queryClient.invalidateQueries({ queryKey: ADMIN_CHAT_HISTORY_KEY });
      toast.success(pickLang("Conversation deleted", "চ্যাট মুছে ফেলা হয়েছে", locale));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  async function ensureConversation(): Promise<string> {
    if (conversationId) return conversationId;
    const conv = await createConvMutation.mutateAsync(
      pickLang("New chat", "নতুন চ্যাট", locale),
    );
    setConversationId(conv.id);
    return conv.id;
  }

  async function handleSend() {
    const prompt = input.trim();
    if (!prompt || isStreaming) return;

    setInput("");
    const userMsgId = `u-${Date.now()}`;
    const botMsgId = `a-${Date.now()}`;

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "user", content: prompt },
      {
        id: botMsgId,
        role: "assistant",
        content: "",
        statusStep: pickLang("Thinking…", "প্রসেস হচ্ছে…", locale),
      },
    ]);
    setIsStreaming(true);

    try {
      const convId = await ensureConversation();
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      await streamSSE({
        path: `/api/v1/admin/chat/conversations/${convId}/messages`,
        method: "POST",
        body: { message: prompt },
        signal: controller.signal,
        onEvent: (event) => {
          if (event.event === "status") {
            const payload = event.data as { step?: string };
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId
                  ? { ...m, statusStep: payload?.step || m.statusStep }
                  : m,
              ),
            );
          } else if (event.event === "token") {
            const payload = event.data as { text?: string };
            if (!payload?.text) return;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId
                  ? { ...m, statusStep: undefined, content: m.content + payload.text }
                  : m,
              ),
            );
          } else if (event.event === "done") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId ? { ...m, statusStep: undefined } : m,
              ),
            );
            void queryClient.invalidateQueries({ queryKey: ADMIN_CHAT_HISTORY_KEY });
          } else if (event.event === "error") {
            const payload = event.data as { message?: string };
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId
                  ? {
                      ...m,
                      statusStep: undefined,
                      error:
                        payload?.message ||
                        pickLang("Assistant error", "অ্যাসিস্ট্যান্ট এরর", locale),
                    }
                  : m,
              ),
            );
          }
        },
        onError: (err) => {
          toast.error(err.message);
        },
      });
    } catch (err) {
      const msg = getErrorMessage(err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMsgId ? { ...m, statusStep: undefined, error: msg } : m,
        ),
      );
    } finally {
      setIsStreaming(false);
    }
  }

  function resetChat() {
    abortRef.current?.abort();
    setConversationId(null);
    setMessages([]);
    setIsStreaming(false);
  }

  const conversations = historyQuery.data ?? [];

  return (
    <Card className="flex h-[620px] overflow-hidden">
      {/* Chat history sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E7E0D6] bg-white md:flex">
        <div className="border-b border-[#E7E0D6] p-3">
          <Button type="button" size="sm" className="w-full" onClick={resetChat}>
            <Plus size={14} />
            {pickLang("New chat", "নতুন চ্যাট", locale)}
          </Button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {historyQuery.isLoading ? (
            <div className="flex items-center justify-center py-8 text-xs text-[#8E847C]">
              <Loader2 size={14} className="animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-[#8E847C]">
              {pickLang("No saved chats yet.", "এখনো কোনো চ্যাট হিস্ট্রি নেই।", locale)}
            </p>
          ) : (
            conversations.map((conv) => {
              const active = conv.id === conversationId;
              const isDeleting = deletingId === conv.id;
              return (
                <div
                  key={conv.id}
                  className={cn(
                    "group flex items-center gap-1 rounded-lg px-2 py-2 transition-colors",
                    active ? "bg-[#F5ECEF] text-[#5B2333]" : "text-[#4A413B] hover:bg-[#FAF8F5]",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => void selectConversation(conv.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-start gap-2 text-left"
                  >
                    <MessageSquare size={14} className="mt-0.5 shrink-0 opacity-70" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">
                        {conv.title || pickLang("New chat", "নতুন চ্যাট", locale)}
                      </p>
                      <p className="text-[10px] text-[#8E847C]">
                        {formatDate(conv.last_message_at || conv.created_at, locale)}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => void handleDeleteConversation(conv.id)}
                    aria-label={pickLang("Delete chat", "চ্যাট মুছুন", locale)}
                    className="shrink-0 cursor-pointer rounded p-1 text-[#8E847C] opacity-0 transition-opacity hover:bg-[#FBECEE] hover:text-[#9F2A34] group-hover:opacity-100 disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Trash2 size={13} />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Main chat pane */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-[#E7E0D6] bg-white px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F5ECEF] text-[#5B2333]">
              <Bot size={18} strokeWidth={1.6} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1F1A17]">
                {pickLang("Iona Ops Assistant", "আয়না অ্যাডমিন অ্যাসিস্ট্যান্ট", locale)}
              </p>
              <p className="text-[11px] text-[#6F655E]">
                {pickLang(
                  "Ask about sales, profit, low stock, orders, or policies.",
                  "বিক্রি, প্রফিট, কম স্টক, অর্ডার বা নীতিমালা নিয়ে জিজ্ঞেস করুন।",
                  locale,
                )}
              </p>
            </div>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={resetChat} className="md:hidden">
            <Plus size={14} />
            {pickLang("New", "নতুন", locale)}
          </Button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF8F5] p-4">
          {loadingHistory ? (
            <div className="flex h-full items-center justify-center text-sm text-[#6F655E]">
              <Loader2 size={18} className="mr-2 animate-spin text-[#5B2333]" />
              {pickLang("Loading chat…", "চ্যাট লোড হচ্ছে…", locale)}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <Sparkles size={24} className="text-[#B68D40]" strokeWidth={1.5} />
              <p className="max-w-md text-sm text-[#6F655E]">
                {pickLang(
                  "Ask about today's orders, revenue, profit, inventory, or payments.",
                  "আজকের অর্ডার, বিক্রি, প্রফিট, স্টক বা পেমেন্ট সম্পর্কে জিজ্ঞেস করুন।",
                  locale,
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {[
                  pickLang("Summarize today's pending orders", "আজকের পেন্ডিং অর্ডারগুলো কী?", locale),
                  pickLang("Check profit summary", "প্রফিটের হিসাব দেখাও", locale),
                  pickLang("Which items are low in stock?", "কোন পণ্যগুলোর স্টক কম?", locale),
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setInput(sample)}
                    className="cursor-pointer rounded-full border border-[#E7E0D6] bg-white px-3 py-1.5 text-xs text-[#4A413B] transition-colors hover:border-[#B68D40] hover:text-[#1F1A17]"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={
                    msg.role === "user"
                      ? "max-w-[80%] rounded-2xl rounded-br-sm bg-[#5B2333] px-4 py-2.5 text-sm text-white"
                      : "max-w-[85%] rounded-2xl rounded-bl-sm border border-[#E7E0D6] bg-white px-4 py-2.5 text-sm text-[#1F1A17]"
                  }
                >
                  {msg.statusStep ? (
                    <p className="inline-flex items-center gap-1.5 text-xs text-[#6F655E]">
                      <Loader2 size={13} className="animate-spin text-[#5B2333]" />
                      {msg.statusStep}
                    </p>
                  ) : null}
                  {msg.content ? (
                    msg.role === "assistant" ? (
                      <MarkdownText content={msg.content} />
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    )
                  ) : null}
                  {msg.error ? (
                    <p className="text-xs font-medium text-[#9F2A34]">{msg.error}</p>
                  ) : null}
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-[#E7E0D6] bg-white p-3">
          <div className="flex items-end gap-2">
            <Textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={pickLang(
                "Ask the admin assistant…",
                "অ্যাডমিন অ্যাসিস্ট্যান্টকে প্রশ্ন লিখুন…",
                locale,
              )}
              className="min-h-[48px] resize-none"
            />
            <Button
              type="button"
              disabled={isStreaming || !input.trim()}
              onClick={() => void handleSend()}
            >
              {isStreaming ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              {pickLang("Send", "পাঠান", locale)}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
