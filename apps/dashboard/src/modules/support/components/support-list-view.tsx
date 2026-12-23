"use client";

import { useSession } from "@iona/auth";
import {
  Button,
  Card,
  EmptyState,
  Pagination,
  Skeleton,
  StatusBadge,
} from "@iona/ui";
import { formatCount, formatDateTime, pickLang } from "@iona/utils";
import { ChevronRight, MessageSquare, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useMySupportThreads } from "../hooks/use-support";
import { NewThreadDialog } from "./new-thread-dialog";

export function SupportListView() {
  const { locale } = useSession();
  const [page, setPage] = useState(1);
  const [newOpen, setNewOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useMySupportThreads(page, 15);

  const threads = data?.items ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("Support", "সাপোর্ট", locale)}
          </h2>
          <p className="text-sm text-[#6F655E]">
            {pickLang(
              "Get live assistance from the Iona support team.", "আয়না সাপোর্ট টিমের সাথে সরাসরি কথা বলুন।", locale,
            )}
          </p>
        </div>
        <Button type="button" size="sm" onClick={() => setNewOpen(true)}>
          <Plus size={15} />
          {pickLang("New Conversation", "নতুন বার্তা", locale)}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title={pickLang("Could not load support threads", "সাপোর্ট বার্তা লোড করা যায়নি", locale)}
          action={
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              {pickLang("Retry", "আবার চেষ্টা করুন", locale)}
            </Button>
          }
        />
      ) : threads.length === 0 ? (
        <EmptyState
          icon={<MessageSquare size={22} />}
          title={pickLang("No support conversations", "কোনো সাপোর্ট বার্তা নেই", locale)}
          description={pickLang(
            "Need help with an order, size, or payment? Start a conversation with us.", "অর্ডার, সাইজ বা পেমেন্ট নিয়ে কোনো প্রশ্ন থাকলে আমাদের জানান।", locale,
          )}
          action={
            <Button size="sm" onClick={() => setNewOpen(true)}>
              <Plus size={15} />
              {pickLang("Start Conversation", "বার্তা শুরু করুন", locale)}
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {threads.map((thread) => (
            <Card
              key={thread.id}
              className="border-[#E7E0D6] bg-white transition-colors hover:border-[#B68D40]"
            >
              <Link
                href={`/support/${encodeURIComponent(thread.id)}`}
                className="flex items-center justify-between gap-4 p-4 sm:p-5"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium text-[#1F1A17]">
                      {thread.subject}
                    </p>
                    <StatusBadge
                      status={thread.status}
                      domain="support"
                      locale={locale}
                    />
                    {thread.unread_by_customer > 0 ? (
                      <span className="rounded-full bg-[#5B2333] px-2 py-0.5 text-[11px] font-medium text-white tabular-nums">
                        {formatCount(thread.unread_by_customer, locale)}{" "}
                        {pickLang("new", "নতুন", locale)}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#6F655E]">
                    {thread.order_number ? (
                      <span className="font-mono text-[#5B2333]">
                        {thread.order_number}
                      </span>
                    ) : null}
                    <span>{formatDateTime(thread.last_message_at, locale)}</span>
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 text-[#8E847C]" />
              </Link>
            </Card>
          ))}
        </div>
      )}

      {data && data.total_pages > 1 ? (
        <Pagination
          page={data.page}
          totalPages={data.total_pages}
          totalItems={data.total}
          onPageChange={setPage}
          locale={locale}
        />
      ) : null}

      <NewThreadDialog open={newOpen} onOpenChange={setNewOpen} />
    </div>
  );
}
