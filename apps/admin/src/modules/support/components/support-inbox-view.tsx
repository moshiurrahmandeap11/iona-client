"use client";

import type { SupportThreadStatus } from "@iona/api-client";
import { RequirePermission, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatusBadge,
  Switch,
} from "@iona/ui";
import { cn, formatRelativeTime, pickLang } from "@iona/utils";
import { Headphones, MessageSquare, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAdminSupportThreads } from "../hooks/use-support";
import { SupportThreadPanel } from "./support-thread-panel";

const ALL_VALUE = "__all__";

export function SupportInboxView({ initialThreadId }: { initialThreadId?: string }) {
  const { locale } = useLocale();
  const [status, setStatus] = useState<string>(ALL_VALUE);
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialThreadId ?? null);

  const threadsQuery = useAdminSupportThreads({
    status: status === ALL_VALUE ? undefined : (status as SupportThreadStatus),
    unassignedOnly,
    q: search,
  });

  const threads = threadsQuery.data?.items ?? [];

  return (
    <RequirePermission permission="support:read">
      <div className="space-y-4">
        <header>
          <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("Support inbox", "গ্রাহক সাপোর্ট ইনবক্স", locale)}
          </h1>
          <p className="mt-1 text-sm text-[#6F655E]">
            {pickLang(
              "Live SSE conversations with customers. Assign staff, reply, and resolve.",
              "গ্রাহকদের সাথে লাইভ কথোপকথন। স্টাফ অ্যাসাইন করুন, উত্তর দিন ও সমাধান করুন।",
              locale,
            )}
          </p>
        </header>

        <div className="grid min-h-[620px] overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white lg:grid-cols-[360px_1fr]">
          <aside className="flex flex-col border-b border-[#E7E0D6] lg:border-b-0 lg:border-r">
            <div className="space-y-2.5 border-b border-[#E7E0D6] p-3">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8E847C]"
                />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={pickLang(
                    "Search name, phone, order…",
                    "নাম, ফোন বা অর্ডার খুঁজুন…",
                    locale,
                  )}
                  className="h-9 pl-8 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_VALUE}>
                        {pickLang("All statuses", "সব স্ট্যাটাস", locale)}
                      </SelectItem>
                      <SelectItem value="pending_admin">
                        {pickLang("Needs reply", "উত্তরের অপেক্ষায়", locale)}
                      </SelectItem>
                      <SelectItem value="open">
                        {pickLang("Open", "খোলা", locale)}
                      </SelectItem>
                      <SelectItem value="waiting_customer">
                        {pickLang("Waiting customer", "গ্রাহকের অপেক্ষায়", locale)}
                      </SelectItem>
                      <SelectItem value="resolved">
                        {pickLang("Resolved", "সমাধান", locale)}
                      </SelectItem>
                      <SelectItem value="closed">
                        {pickLang("Closed", "বন্ধ", locale)}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#4A413B]">
                  <Switch
                    checked={unassignedOnly}
                    onCheckedChange={setUnassignedOnly}
                  />
                  {pickLang("Unassigned", "অনির্ধারিত", locale)}
                </label>
              </div>
            </div>

            <div className="flex-1 divide-y divide-[#E7E0D6] overflow-y-auto">
              {threadsQuery.isLoading ? (
                <div className="space-y-2 p-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : threads.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#6F655E]">
                  {pickLang("No threads found.", "কোনো কথোপকথন পাওয়া যায়নি।", locale)}
                </div>
              ) : (
                threads.map((thread) => {
                  const isActive = selectedId === thread.id;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => setSelectedId(thread.id)}
                      className={cn(
                        "w-full space-y-1.5 px-3.5 py-3 text-left transition-colors",
                        isActive ? "bg-[#F5ECEF]" : "hover:bg-[#FAF8F5]",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#1F1A17]">
                          {thread.customer_name}
                        </p>
                        {thread.unread_by_admin > 0 ? (
                          <Badge variant="brand" className="px-1.5 py-0 text-[10px]">
                            {thread.unread_by_admin}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="truncate text-xs text-[#4A413B]">{thread.subject}</p>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <StatusBadge
                          status={thread.status}
                          domain="support"
                          locale={locale}
                          className="text-[10px]"
                        />
                        <span className="text-[10px] text-[#8E847C]">
                          {formatRelativeTime(thread.last_message_at, locale)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="flex min-h-[520px] flex-col">
            {selectedId ? (
              <div className="flex h-full flex-col">
                <SupportThreadPanel threadId={selectedId} />
                <div className="flex justify-end border-t border-[#E7E0D6] bg-[#FAF8F5] px-4 py-1.5">
                  <Button variant="ghost" size="sm" className="h-7 text-[11px]" asChild>
                    <Link href={`/support/${selectedId}`}>
                      {pickLang("Open full page", "আলাদা পেজে খুলুন", locale)}
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8">
                <EmptyState
                  icon={<Headphones size={24} strokeWidth={1.5} />}
                  title={pickLang("Select a conversation", "একটি কথোপকথন নির্বাচন করুন", locale)}
                  description={pickLang(
                    "Pick any customer message from the left list to start live chat.",
                    "লাইভ উত্তর দিতে বাম পাশের তালিকা থেকে একটি থ্রেড বেছে নিন।",
                    locale,
                  )}
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </RequirePermission>
  );
}

export function SupportDetailPageView({ threadId }: { threadId: string }) {
  const { locale } = useLocale();
  return (
    <RequirePermission permission="support:read">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquare size={18} className="text-[#5B2333]" />
            <h1 className="font-serif text-xl font-medium text-[#1F1A17]">
              {pickLang("Support thread", "সাপোর্ট থ্রেড", locale)}
            </h1>
          </div>
          <Button variant="secondary" size="sm" asChild>
            <Link href="/support">{pickLang("Back to inbox", "ইনবক্সে ফিরুন", locale)}</Link>
          </Button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white">
          <SupportThreadPanel threadId={threadId} />
        </div>
      </div>
    </RequirePermission>
  );
}
