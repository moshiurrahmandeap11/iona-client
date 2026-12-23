"use client";

import { streamSSE } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { Badge, Button, Card, Textarea, toast } from "@iona/ui";
import { pickLang } from "@iona/utils";
import { Bot, Loader2, RotateCcw, Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCreateAdminChatConversationMutation } from "../hooks/use-chatbot";

interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  statusStep?: string;
  meta?: { tokensIn?: number; tokensOut?: number; latencyMs?: number };
  error?: string;
}

export function AdminAssistantTab() {
  const { locale } = useLocale();
  const createConvMutation = useCreateAdminChatConversationMutation();

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  async function ensureConversation(): Promise<string> {
    if (conversationId) return conversationId;
    const conv = await createConvMutation.mutateAsync(
      pickLang("Admin assistant", "অ্যাডমিন অ্যাসিস্ট্যান্ট", locale),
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
        statusStep: pickLang("Thinking…", "ভাবছি…", locale),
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
            const payload = event.data as {
              tokens_in?: number;
              tokens_out?: number;
              latency_ms?: number;
            };
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId
                  ? {
                      ...m,
                      statusStep: undefined,
                      meta: {
                        tokensIn: payload?.tokens_in,
                        tokensOut: payload?.tokens_out,
                        latencyMs: payload?.latency_ms,
                      },
                    }
                  : m,
              ),
            );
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
                        pickLang("Streaming error", "উত্তর তৈরিতে সমস্যা হয়েছে", locale),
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
      const msg =
        err instanceof Error
          ? err.message
          : pickLang("Could not reach AI assistant", "AI অ্যাসিস্ট্যান্টে সংযোগ হয়নি", locale);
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

  return (
    <Card className="flex h-[580px] flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-[#E7E0D6] px-4 py-3">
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
                "Ask about low stock, policies, orders, or today's operations.",
                "কম স্টক, নীতিমালা, অর্ডার বা প্রতিদিনের কাজের বিষয়ে জিজ্ঞেস করুন।",
                locale,
              )}
            </p>
          </div>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={resetChat}>
          <RotateCcw size={14} />
          {pickLang("New chat", "নতুন চ্যাট", locale)}
        </Button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF8F5] p-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <Sparkles size={24} className="text-[#B68D40]" strokeWidth={1.5} />
            <p className="max-w-md text-sm text-[#6F655E]">
              {pickLang(
                "Grounded SSE assistant connected to Iona knowledge base & live tools.",
                "আয়নার নলেজ বেস ও লাইভ ডেটার সাথে যুক্ত AI অ্যাসিস্ট্যান্ট।",
                locale,
              )}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                pickLang("Summarize today's pending orders", "আজকের পেন্ডিং অর্ডারগুলো কী?", locale),
                pickLang("Which items are low in stock?", "কোন পণ্যগুলোর স্টক কম?", locale),
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setInput(sample)}
                  className="rounded-full border border-[#E7E0D6] bg-white px-3 py-1.5 text-xs text-[#4A413B] transition-colors hover:border-[#B68D40] hover:text-[#1F1A17]"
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
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                ) : null}
                {msg.error ? (
                  <p className="text-xs font-medium text-[#9F2A34]">{msg.error}</p>
                ) : null}
              </div>
              {msg.meta?.latencyMs ? (
                <div className="mt-1 flex items-center gap-1.5 px-1">
                  <Badge variant="default" className="px-1.5 py-0 text-[10px] tabular-nums">
                    {msg.meta.latencyMs}ms
                  </Badge>
                  {msg.meta.tokensOut ? (
                    <Badge variant="default" className="px-1.5 py-0 text-[10px] tabular-nums">
                      {msg.meta.tokensIn ?? 0}→{msg.meta.tokensOut} tok
                    </Badge>
                  ) : null}
                </div>
              ) : null}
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
              "অ্যাডমিন অ্যাসিস্ট্যান্টকে প্রশ্ন করুন…",
              locale,
            )}
            className="min-h-[52px] flex-1 resize-none"
          />
          <Button
            type="button"
            disabled={!input.trim() || isStreaming}
            onClick={() => void handleSend()}
          >
            {isStreaming ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Send size={15} />
            )}
            {pickLang("Send", "পাঠান", locale)}
          </Button>
        </div>
      </div>
    </Card>
  );
}
