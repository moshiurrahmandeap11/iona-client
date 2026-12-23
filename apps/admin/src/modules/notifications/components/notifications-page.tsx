"use client";

import { useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Pagination,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@iona/ui";
import { cn, formatCount, formatDateTime, formatRelativeTime, pickLang } from "@iona/utils";
import { Bell, Check, CheckCheck, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsList,
  useUnreadNotificationsCount,
} from "../hooks/use-notifications";

export function NotificationsPageView() {
  const { locale } = useLocale();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);

  const { data: unreadCount = 0 } = useUnreadNotificationsCount(true);
  const { data, isLoading } = useNotificationsList({
    unread_only: filter === "unread",
    page,
    page_size: 20,
  });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = data?.items ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("Notifications", "নোটিফিকেশন", locale)}
          </h1>
          <p className="mt-1 text-sm text-[#6F655E]">
            {pickLang(
              "Order alerts, bKash verification requests, low stock, and support messages.",
              "নতুন অর্ডার, বিকাশ যাচাই, লো-স্টক এবং সাপোর্ট বার্তার সব আপডেট।",
              locale,
            )}
          </p>
        </div>
        <Button
          variant="secondary"
          disabled={unreadCount === 0 || markAllRead.isPending}
          onClick={() => markAllRead.mutate()}
        >
          <CheckCheck size={16} strokeWidth={1.6} />
          {pickLang("Mark all as read", "সব পঠিত চিহ্নিত করুন", locale)}
        </Button>
      </div>

      <Tabs
        value={filter}
        onValueChange={(val) => {
          setFilter(val as "all" | "unread");
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="all">
            {pickLang("All", "সব", locale)}
          </TabsTrigger>
          <TabsTrigger value="unread">
            {pickLang("Unread", "অপঠিত", locale)}
            {unreadCount > 0 ? (
              <span className="ml-1.5 rounded-full bg-[#5B2333]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#5B2333] tabular-nums">
                {formatCount(unreadCount, locale)}
              </span>
            ) : null}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Bell size={20} strokeWidth={1.5} />}
              title={pickLang("All caught up", "কোনো নোটিফিকেশন নেই", locale)}
              description={pickLang(
                "New store events will appear here automatically.",
                "স্টোরের নতুন আপডেটগুলো এখানে স্বয়ংক্রিয়ভাবে দেখা যাবে।",
                locale,
              )}
            />
          </div>
        ) : (
          <div className="divide-y divide-[#EFEAE2]">
            {items.map((item) => {
              const isUnread = !item.is_read && !item.read_at;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-start sm:justify-between",
                    isUnread ? "bg-[#FBF6F0]" : "bg-white",
                  )}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {isUnread ? (
                        <span className="size-2 rounded-full bg-[#5B2333]" aria-hidden="true" />
                      ) : null}
                      <h3 className="text-sm font-semibold text-[#1F1A17]">{item.title}</h3>
                      <Badge variant="default" className="text-[11px]">
                        {item.type.replace(/_/g, " ")}
                      </Badge>
                    </div>
                    <p className="text-sm text-[#6F655E]">{item.body}</p>
                    <p className="text-xs text-[#8E847C]">
                      {formatRelativeTime(item.created_at, locale)} ·{" "}
                      {formatDateTime(item.created_at, locale)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {item.link ? (
                      <Link href={item.link}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            if (isUnread) markRead.mutate(item.id);
                          }}
                        >
                          {pickLang("Open", "খুলুন", locale)}
                          <ExternalLink size={13} strokeWidth={1.6} />
                        </Button>
                      </Link>
                    ) : null}
                    {isUnread ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={markRead.isPending}
                        onClick={() => markRead.mutate(item.id)}
                      >
                        <Check size={14} strokeWidth={1.75} />
                        {pickLang("Mark read", "পঠিত", locale)}
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {data && data.total_pages > 1 ? (
        <Pagination
          page={page}
          totalPages={data.total_pages}
          totalItems={data.total}
          onPageChange={setPage}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
