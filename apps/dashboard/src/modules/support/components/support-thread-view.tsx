"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@iona/api-client";
import { useSession } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  Skeleton,
  StatusBadge,
  Textarea,
  toast,
} from "@iona/ui";
import { formatDateTime, pickLang } from "@iona/utils";
import { ArrowLeft, Headphones, Send, User, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  useSendSupportMessage,
  useSupportThreadDetail,
  useSupportThreadStream,
} from "../hooks/use-support";
import {
  type SendSupportMessageValues,
  sendSupportMessageSchema,
} from "../schemas";

interface SupportThreadViewProps {
  threadId: string;
}

export function SupportThreadView({ threadId }: SupportThreadViewProps) {
  const { locale } = useSession();
  const threadQuery = useSupportThreadDetail(threadId);
  const sendMutation = useSendSupportMessage(threadId);
  const { connected } = useSupportThreadStream(threadId, Boolean(threadQuery.data));
  const endRef = useRef<HTMLDivElement | null>(null);

  const form = useForm<SendSupportMessageValues>({
    resolver: zodResolver(sendSupportMessageSchema),
    defaultValues: { body: "" },
  });

  const messages = threadQuery.data?.messages ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const onSubmit = async (values: SendSupportMessageValues) => {
    try {
      await sendMutation.mutateAsync(values.body);
      form.reset({ body: "" });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (threadQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-[460px] w-full rounded-2xl" />
      </div>
    );
  }

  if (threadQuery.isError || !threadQuery.data) {
    return (
      <EmptyState
        title={pickLang("Conversation not found", "কথোপকথন পাওয়া যায়নি", locale)}
        action={
          <Button asChild variant="secondary" size="sm">
            <Link href="/support">
              <ArrowLeft size={15} />
              {pickLang("Back to support", "সাপোর্টে ফিরুন", locale)}
            </Link>
          </Button>
        }
      />
    );
  }

  const thread = threadQuery.data;
  const isClosed = thread.status.toLowerCase() === "closed";

  return (
    <div className="space-y-4">
      <Button asChild variant="ghost" size="sm" className="-ml-2 text-[#6F655E]">
        <Link href="/support">
          <ArrowLeft size={15} />
          {pickLang("Back to support", "সাপোর্ট তালিকা", locale)}
        </Link>
      </Button>

      <Card className="flex h-[calc(100vh-14rem)] min-h-[460px] flex-col overflow-hidden border-[#E7E0D6] bg-white">
        <CardHeader className="shrink-0 border-b border-[#E7E0D6] pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-serif text-xl font-medium text-[#1F1A17]">
                {thread.subject}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6F655E]">
                <StatusBadge
                  status={thread.status}
                  domain="support"
                  locale={locale}
                />
                {thread.order_number ? (
                  <Link
                    href={`/orders/${encodeURIComponent(thread.order_number)}`}
                    className="font-mono text-[#5B2333] hover:underline"
                  >
                    {thread.order_number}
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-medium text-[#6F655E]">
              {connected ? (
                <>
                  <Wifi size={12} className="text-[#216E4E]" />
                  <span>{pickLang("Live", "লাইভ", locale)}</span>
                </>
              ) : (
                <>
                  <WifiOff size={12} className="text-[#8E847C]" />
                  <span>{pickLang("Synced", "সংযুক্ত", locale)}</span>
                </>
              )}
            </div>
          </div>
        </CardHeader>

        {/* Message feed */}
        <CardContent className="flex-1 space-y-4 overflow-y-auto bg-[#FAF8F5]/50 p-4 sm:p-6">
          {messages.length === 0 ? (
            <p className="text-center text-sm text-[#6F655E]">
              {pickLang("No messages yet.", "এখনো কোনো বার্তা নেই।", locale)}
            </p>
          ) : (
            messages.map((msg) => {
              const isCustomer = msg.sender_type === "customer";
              const isSystem = msg.sender_type === "system";

              if (isSystem) {
                return (
                  <div key={msg.id} className="text-center">
                    <span className="inline-block rounded-full bg-[#EFE9DF] px-3 py-1 text-xs text-[#6F655E]">
                      {msg.body}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isCustomer ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                      isCustomer
                        ? "bg-[#5B2333] text-white"
                        : "border border-[#E7E0D6] bg-white text-[#5B2333]"
                    }`}
                  >
                    {isCustomer ? <User size={15} /> : <Headphones size={15} />}
                  </div>
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                      isCustomer
                        ? "rounded-tr-sm bg-[#5B2333] text-white"
                        : "rounded-tl-sm border border-[#E7E0D6] bg-white text-[#1F1A17]"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        isCustomer ? "text-white/75" : "text-[#8E847C]"
                      }`}
                    >
                      {formatDateTime(msg.created_at, locale)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </CardContent>

        {/* Composer */}
        <div className="shrink-0 border-t border-[#E7E0D6] bg-white p-3 sm:p-4">
          {isClosed ? (
            <p className="text-center text-xs text-[#6F655E]">
              {pickLang(
                "This conversation is closed. Start a new thread if you need more help.", "এই কথোপকথনটি বন্ধ করা হয়েছে। আরও সাহায্যের জন্য নতুন বার্তা শুরু করুন।", locale,
              )}
            </p>
          ) : (
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex items-end gap-2.5"
            >
              <div className="flex-1">
                <Textarea
                  rows={2}
                  placeholder={pickLang("Write a reply…", "আপনার বার্তা লিখুন…", locale)}
                  className="min-h-[48px] resize-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void form.handleSubmit(onSubmit)();
                    }
                  }}
                  {...form.register("body")}
                />
              </div>
              <Button
                type="submit"
                size="icon"
                disabled={sendMutation.isPending}
                aria-label={pickLang("Send", "পাঠান", locale)}
                className="size-11 shrink-0"
              >
                <Send size={17} />
              </Button>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
}
