"use client";

import { useSession } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Pagination,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
} from "@iona/ui";
import { formatDateTime, pickLang } from "@iona/utils";
import { Bot, ChevronRight, MessageCircle, User } from "lucide-react";
import { useState } from "react";
import {
  useChatConversationDetail,
  useMyChatConversations,
} from "../hooks/use-chats";

export function ChatsHistoryView() {
  const { locale } = useSession();
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const listQuery = useMyChatConversations(page, 15);
  const detailQuery = useChatConversationDetail(selectedId);

  const conversations = listQuery.data?.items ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
          {pickLang("AI Chat History", "এআই চ্যাট হিস্টোরি", locale)}
        </h2>
        <p className="text-sm text-[#6F655E]">
          {pickLang(
            "Review past conversations with the Iona shopping assistant.", "আয়না এআই সহকারীর সাথে আপনার আগের কথোপকথনগুলো দেখুন।", locale,
          )}
        </p>
      </div>

      {listQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : listQuery.isError ? (
        <EmptyState
          title={pickLang("Could not load chat history", "চ্যাট হিস্টোরি লোড করা যায়নি", locale)}
          action={
            <Button variant="secondary" size="sm" onClick={() => listQuery.refetch()}>
              {pickLang("Retry", "আবার চেষ্টা করুন", locale)}
            </Button>
          }
        />
      ) : conversations.length === 0 ? (
        <EmptyState
          icon={<Bot size={22} />}
          title={pickLang("No AI chats yet", "এখনো কোনো এআই চ্যাট নেই", locale)}
          description={pickLang(
            "When you chat with our shopping assistant on the store, your past conversations will be saved here.", "স্টোরে এআই সহকারীর সাথে কথা বললে সেই কথোপকথনগুলো এখানে সংরক্ষিত থাকবে।", locale,
          )}
        />
      ) : (
        <div className="space-y-3">
          {conversations.map((conv) => (
            <Card
              key={conv.id}
              className="border-[#E7E0D6] bg-white transition-colors hover:border-[#B68D40]"
            >
              <button
                type="button"
                onClick={() => setSelectedId(conv.id)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F5ECEF] text-[#5B2333]">
                    <MessageCircle size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#1F1A17]">
                      {conv.title || pickLang("Untitled conversation", "কথোপকথন", locale)}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6F655E]">
                      <span>{formatDateTime(conv.last_message_at, locale)}</span>
                      <Badge variant="default" className="text-[11px] uppercase">
                        {conv.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 text-[#8E847C]" />
              </button>
            </Card>
          ))}
        </div>
      )}

      {listQuery.data && listQuery.data.total_pages > 1 ? (
        <Pagination
          page={listQuery.data.page}
          totalPages={listQuery.data.total_pages}
          totalItems={listQuery.data.total}
          onPageChange={setPage}
          locale={locale}
        />
      ) : null}

      {/* Read-only transcript drawer */}
      <Sheet
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
          <SheetHeader className="border-b border-[#E7E0D6] pb-4">
            <SheetTitle className="font-serif text-lg">
              {detailQuery.data?.title ||
                pickLang("Chat Transcript", "কথোপকথনের বিবরণ", locale)}
            </SheetTitle>
            <SheetDescription>
              {pickLang(
                "Read-only transcript of your past AI conversation.", "এটি আপনার পূর্ববর্তী কথোপকথনের সংরক্ষিত অনুলিপি (শুধুমাত্র দেখার জন্য)।", locale,
              )}
            </SheetDescription>
          </SheetHeader>

          <SheetBody className="flex-1 space-y-4 overflow-y-auto py-4">
            {detailQuery.isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-16 w-4/5 rounded-2xl" />
                ))}
              </div>
            ) : detailQuery.isError || !detailQuery.data ? (
              <CardContent className="p-0 text-sm text-[#9F2A34]">
                {pickLang(
                  "Could not load messages.", "বার্তাগুলো লোড করা যায়নি।", locale,
                )}
              </CardContent>
            ) : (detailQuery.data.messages ?? []).length === 0 ? (
              <p className="text-sm text-[#6F655E]">
                {pickLang("No messages in this conversation.", "কোনো বার্তা নেই।", locale)}
              </p>
            ) : (
              (detailQuery.data.messages ?? []).map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
                        isUser
                          ? "bg-[#5B2333] text-white"
                          : "bg-[#F5ECEF] text-[#5B2333]"
                      }`}
                    >
                      {isUser ? <User size={14} /> : <Bot size={14} />}
                    </div>
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isUser
                          ? "rounded-tr-sm bg-[#5B2333] text-white"
                          : "rounded-tl-sm border border-[#E7E0D6] bg-[#FAF8F5] text-[#1F1A17]"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          isUser ? "text-white/70" : "text-[#8E847C]"
                        }`}
                      >
                        {formatDateTime(msg.created_at, locale)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  );
}
