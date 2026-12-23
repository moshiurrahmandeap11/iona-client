"use client";

import { useLocale } from "@iona/auth";
import { Button, Skeleton } from "@iona/ui";
import { cn, formatCount, formatRelativeTime, pickLang } from "@iona/utils";
import { Bell, CheckCheck, Circle } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsList,
  useUnreadNotificationsCount,
} from "../hooks/use-notifications";

export function NotificationBell() {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: unreadCount = 0 } = useUnreadNotificationsCount(true);
  const { data, isLoading } = useNotificationsList({
    page: 1,
    page_size: 5,
    unread_only: false,
  });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  useEffect(() => {
    if (!open) return;
    const onDocClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = data?.items ?? [];

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={pickLang("Notifications", "নোটিফিকেশন", locale)}
        aria-expanded={open}
        className="relative"
      >
        <Bell size={18} strokeWidth={1.6} />
        {unreadCount > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5B2333] px-1 text-[10px] font-semibold leading-none text-white tabular-nums">
            {unreadCount > 99 ? "99+" : formatCount(unreadCount, locale)}
          </span>
        ) : null}
      </Button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#E7E0D6] bg-white shadow-[0_12px_32px_rgba(31,26,23,0.12)] z-50"
        >
          <div className="flex items-center justify-between border-b border-[#EFEAE2] px-3.5 py-2.5">
            <div className="text-sm font-semibold text-[#1F1A17]">
              {pickLang("Notifications", "নোটিফিকেশন", locale)}
              {unreadCount > 0 ? (
                <span className="ml-1.5 text-xs font-normal text-[#6F655E] tabular-nums">
                  ({formatCount(unreadCount, locale)})
                </span>
              ) : null}
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5B2333] hover:text-[#461A26] cursor-pointer disabled:opacity-50"
              >
                <CheckCheck size={13} strokeWidth={1.75} />
                {pickLang("Mark all", "সব পঠিত", locale)}
              </button>
            ) : null}
          </div>

          <div className="max-h-80 divide-y divide-[#F4EFE8] overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2.5 p-3.5">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-[#6F655E]">
                {pickLang("No notifications yet", "কোনো নোটিফিকেশন নেই", locale)}
              </div>
            ) : (
              items.map((item) => {
                const isUnread = !item.is_read && !item.read_at;
                const inner = (
                  <div
                    className={cn(
                      "flex items-start gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-[#FAF8F5]",
                      isUnread && "bg-[#FBF6F0]",
                    )}
                    onClick={() => {
                      if (isUnread) markRead.mutate(item.id);
                      setOpen(false);
                    }}
                  >
                    <span className="mt-1.5 shrink-0">
                      {isUnread ? (
                        <Circle size={7} className="fill-[#5B2333] text-[#5B2333]" />
                      ) : (
                        <span className="block size-[7px]" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#1F1A17]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#6F655E]">
                        {item.body}
                      </p>
                      <p className="mt-1 text-[11px] text-[#8E847C]">
                        {formatRelativeTime(item.created_at, locale)}
                      </p>
                    </div>
                  </div>
                );

                return item.link ? (
                  <Link key={item.id} href={item.link} className="block">
                    {inner}
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    className="block w-full text-left cursor-pointer"
                  >
                    {inner}
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-[#EFEAE2] bg-[#FAF8F5] px-3.5 py-2 text-center">
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-[#5B2333] hover:text-[#461A26]"
            >
              {pickLang("View all notifications", "সব নোটিফিকেশন দেখুন", locale)}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
