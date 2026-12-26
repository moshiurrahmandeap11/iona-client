"use client";

import {
  createCustomerChatConversation,
  getErrorMessage,
  streamSSE,
  submitChatMessageFeedback,
} from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { Button, Input, toast } from "@iona/ui";
import { cn, formatMoney, pickLang } from "@iona/utils";
import { MarkdownText } from "@iona/ui";
import {
  ArrowRight,
  Headset,
  Loader2,
  MessageSquareText,
  Send,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { usePublicSettings } from "@/lib/public-settings";
import type { ChatCardsPayload, ChatProductCard, LocalChatMessage } from "../types";

const CHAT_CONV_STORAGE_KEY = "iona_store_chat_conv_id";

const STATUS_LABELS: Record<string, { bn: string; en: string }> = {
  searching_knowledge: { bn: "তথ্য খুঁজছি...", en: "Searching store knowledge..." },
  checking_payment: { bn: "পেমেন্ট তথ্য যাচাই করছি...", en: "Checking payment instructions..." },
  searching_products: { bn: "পণ্য খুঁজে দেখছি...", en: "Searching products..." },
};

const STARTER_PROMPTS_BN = [
  "বোরকা সংগ্রহ দেখান",
  "কাচের চুড়ির দাম কত?",
  "বিকাশে পেমেন্ট কীভাবে করবো?",
  "ডেলিভারি চার্জ কত?",
];

const STARTER_PROMPTS_EN = [
  "Show me borka collection",
  "What is the price of bangles?",
  "How to pay with bKash?",
  "Delivery charges from Netrokona?",
];

export function ChatbotWidget() {
  const { locale } = useLocale();
  const { data: settings } = usePublicSettings();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<LocalChatMessage[]>([]);
  const [statusStep, setStatusStep] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(CHAT_CONV_STORAGE_KEY);
      if (saved) setConversationId(saved);
    } catch {
      // Ignore storage errors
    }
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, statusStep, open]);

  if (settings && settings.chatbotEnabled === false) {
    return null;
  }

  const ensureConversation = async (): Promise<string> => {
    if (conversationId) return conversationId;
    const { data } = await createCustomerChatConversation({
      body: { title: "Storefront Assistant" },
      throwOnError: true,
    });
    setConversationId(data.id);
    try {
      window.sessionStorage.setItem(CHAT_CONV_STORAGE_KEY, data.id);
    } catch {
      // Ignore storage errors
    }
    return data.id;
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isStreaming) return;

    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now()}`;

    setInput("");
    setStatusStep(null);
    setIsStreaming(true);
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "user", content: text },
      { id: assistantMsgId, role: "assistant", content: "", isStreaming: true },
    ]);

    try {
      const convId = await ensureConversation();
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      await streamSSE({
        path: `/api/v1/chat/conversations/${convId}/messages`,
        method: "POST",
        body: { message: text },
        signal: controller.signal,
        onEvent: (event) => {
          if (event.event === "meta") {
            const payload = event.data as { message_id?: string };
            if (payload?.message_id) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, serverMessageId: payload.message_id } : m,
                ),
              );
            }
          } else if (event.event === "status") {
            const payload = event.data as { step?: string };
            if (payload?.step) setStatusStep(payload.step);
          } else if (event.event === "token") {
            const payload = event.data as { text?: string };
            setStatusStep(null);
            if (typeof payload?.text === "string") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: m.content + payload.text } : m,
                ),
              );
            }
          } else if (event.event === "cards") {
            const payload = event.data as ChatCardsPayload;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, cards: payload } : m)),
            );
          } else if (event.event === "error") {
            const payload = event.data as { message?: string };
            const errMsg =
              payload?.message ||
              (locale === "bn" ? "উত্তর তৈরিতে সমস্যা হয়েছে।" : "Failed to generate reply.");
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, content: m.content || errMsg, isStreaming: false, error: true }
                  : m,
              ),
            );
          } else if (event.event === "done") {
            setStatusStep(null);
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, isStreaming: false } : m)),
            );
          }
        },
      });
    } catch (err) {
      const msg = getErrorMessage(err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? { ...m, content: m.content || msg, isStreaming: false, error: true }
            : m,
        ),
      );
    } finally {
      setStatusStep(null);
      setIsStreaming(false);
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, isStreaming: false } : m)),
      );
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleFeedback = async (msg: LocalChatMessage, feedback: "up" | "down") => {
    if (!msg.serverMessageId || msg.feedback === feedback) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, feedback } : m)),
    );
    try {
      await submitChatMessageFeedback({
        path: { message_id: msg.serverMessageId },
        body: { feedback },
        throwOnError: true,
      });
      toast.success(locale === "bn" ? "মতামতের জন্য ধন্যবাদ" : "Thanks for your feedback");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const statusText = statusStep
    ? pickLang(
        STATUS_LABELS[statusStep]?.en ?? statusStep,
        STATUS_LABELS[statusStep]?.bn ?? statusStep,
        locale,
      )
    : null;

  const starters = locale === "bn" ? STARTER_PROMPTS_BN : STARTER_PROMPTS_EN;

  return (
    <div className="fixed right-4 bottom-20 z-50 lg:right-6 lg:bottom-6">
      {open ? (
        <div className="flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#D6CCB9] bg-[#FAF8F5] shadow-[0_16px_40px_rgba(31,26,23,0.14)]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E7E0D6] bg-[#5B2333] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="size-4 text-[#F3D8A0]" />
              </div>
              <div>
                <p className="font-serif text-sm font-semibold leading-tight">
                  {locale === "bn" ? "আয়না সহকারী" : "Iona Assistant"}
                </p>
                <p className="text-[11px] text-white/80">
                  {locale === "bn" ? "পণ্য, পেমেন্ট ও ডেলিভারি সহায়তা" : "Products, payment & delivery help"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={locale === "bn" ? "বন্ধ করুন" : "Close"}
              className="rounded-md p-1 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="space-y-4 py-2">
                <div className="rounded-xl border border-[#E7E0D6] bg-white p-3.5 text-sm leading-relaxed text-[#4A413B]">
                  {locale === "bn"
                    ? "আসসালামু আলাইকুম! আমি আয়না সহকারী। বোরকা, কাচের চুড়ি, বিকাশ পেমেন্ট বা ডেলিভারি সম্পর্কে যেকোনো প্রশ্ন করুন।"
                    : "Assalamu Alaikum! Ask me anything about borka, bangles, bKash payment, or delivery from Netrokona."}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {starters.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-full border border-[#D6CCB9] bg-white px-3 py-1.5 text-xs text-[#4A413B] transition-colors hover:border-[#5B2333] hover:text-[#5B2333]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col gap-1.5",
                  msg.role === "user" ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                    msg.role === "user"
                      ? "rounded-br-sm bg-[#5B2333] text-white"
                      : msg.error
                        ? "rounded-bl-sm border border-[#EABFC4] bg-[#FBECEE] text-[#9F2A34]"
                        : "rounded-bl-sm border border-[#E7E0D6] bg-white text-[#1F1A17]",
                  )}
                >
                  {msg.content ? (
                    msg.role === "assistant" && !msg.error ? (
                      <MarkdownText
                        content={msg.content}
                        onLinkClick={(href) => {
                          if (href.startsWith("/")) setOpen(false);
                        }}
                      />
                    ) : (
                      msg.content
                    )
                  ) : msg.isStreaming ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6F655E]">
                      <Loader2 className="size-3.5 animate-spin" />
                      {statusText || (locale === "bn" ? "উত্তর তৈরি হচ্ছে..." : "Thinking...")}
                    </span>
                  ) : null}
                </div>

                {/* Grounded DB product cards (only when reply has no inline product links) */}
                {!msg.isStreaming &&
                msg.cards?.products &&
                msg.cards.products.length > 0 &&
                !/\]\(\/products\/[^)\s]+\)/.test(msg.content) ? (
                  <div className="grid w-full max-w-[92%] gap-2">
                    {msg.cards.products.map((prod: ChatProductCard) => (
                      <Link
                        key={prod.product_id}
                        href={`/products/${prod.slug}`}
                        onClick={() => setOpen(false)}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-[#E7E0D6] bg-white px-3 py-2.5 transition-colors hover:border-[#5B2333]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#1F1A17] group-hover:text-[#5B2333]">
                            {pickLang(prod.name, prod.name_bn, locale)}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-xs">
                            <span className="font-semibold text-[#5B2333] tabular-nums">
                              {prod.price_display && locale === "bn"
                                ? prod.price_display
                                : formatMoney(prod.price, { locale })}
                            </span>
                            {prod.rating_avg && prod.rating_avg > 0 ? (
                              <span className="inline-flex items-center gap-0.5 text-[11px] text-[#6F655E]">
                                <Star className="size-3 fill-[#B68D40] text-[#B68D40]" />
                                {prod.rating_avg.toFixed(1)}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <ArrowRight className="size-4 shrink-0 text-[#8E847C] group-hover:text-[#5B2333]" />
                      </Link>
                    ))}
                  </div>
                ) : null}

                {/* Feedback row for completed assistant messages */}
                {msg.role === "assistant" && !msg.isStreaming && msg.serverMessageId && !msg.error ? (
                  <div className="flex items-center gap-1 pl-1">
                    <button
                      type="button"
                      onClick={() => void handleFeedback(msg, "up")}
                      aria-label={locale === "bn" ? "সহায়ক হয়েছে" : "Helpful"}
                      className={cn(
                        "rounded p-1 transition-colors hover:bg-[#EFEAE2]",
                        msg.feedback === "up" ? "text-[#216E4E]" : "text-[#8E847C]",
                      )}
                    >
                      <ThumbsUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleFeedback(msg, "down")}
                      aria-label={locale === "bn" ? "সহায়ক হয়নি" : "Not helpful"}
                      className={cn(
                        "rounded p-1 transition-colors hover:bg-[#EFEAE2]",
                        msg.feedback === "down" ? "text-[#9F2A34]" : "text-[#8E847C]",
                      )}
                    >
                      <ThumbsDown className="size-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          {/* Human handoff bar */}
          <div className="flex items-center justify-between border-t border-[#E7E0D6] bg-[#F4EFE8] px-3.5 py-2 text-[11px]">
            <span className="text-[#6F655E]">
              {locale === "bn" ? "সরাসরি সাহায্য দরকার?" : "Need a human agent?"}
            </span>
            <Link
              href="/support"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 font-medium text-[#5B2333] hover:underline"
            >
              <Headset className="size-3.5" />
              {locale === "bn" ? "সাপোর্ট টিমের সাথে কথা বলুন" : "Talk to Support"}
            </Link>
          </div>

          {/* Composer */}
          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#E7E0D6] bg-white p-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={locale === "bn" ? "প্রশ্ন লিখুন..." : "Type your question..."}
              disabled={isStreaming}
              className="h-9 text-xs"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isStreaming}
              aria-label={locale === "bn" ? "পাঠান" : "Send"}
              className="size-9 shrink-0"
            >
              {isStreaming ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            </Button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={locale === "bn" ? "আয়না সহকারী খুলুন" : "Open Iona Assistant"}
          className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full border border-[#461A26] bg-[#5B2333] text-white shadow-[0_8px_24px_rgba(91,35,51,0.28)] transition-transform hover:-translate-y-0.5 hover:bg-[#461A26]"
        >
          <MessageSquareText className="size-5" />
        </button>
      )}
    </div>
  );
}
