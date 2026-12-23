"use client";

import {
  type SupportMessageRead,
  type SupportThreadStatus,
  streamSSE,
} from "@iona/api-client";
import { Can, useCurrentUser, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  EmptyState,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatusBadge,
  Textarea,
  toast,
} from "@iona/ui";
import { formatDateTime, pickLang, toTelHref } from "@iona/utils";
import {
  AlertCircle,
  CheckCircle2,
  Phone,
  RefreshCw,
  Send,
  UserCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  useAdminStaffOptions,
  useAdminSupportThreadDetail,
  useReplySupportThreadMutation,
  useUpdateSupportThreadMutation,
} from "../hooks/use-support";

const UNASSIGNED_VALUE = "__unassigned__";

const THREAD_STATUSES: readonly { value: SupportThreadStatus; bn: string; en: string }[] = [
  { value: "open", bn: "খোলা", en: "Open" },
  { value: "pending_admin", bn: "উত্তরের অপেক্ষায়", en: "Needs reply" },
  { value: "waiting_customer", bn: "গ্রাহকের অপেক্ষায়", en: "Waiting customer" },
  { value: "resolved", bn: "সমাধান হয়েছে", en: "Resolved" },
  { value: "closed", bn: "বন্ধ", en: "Closed" },
];

export function SupportThreadPanel({ threadId }: { threadId: string }) {
  const { locale } = useLocale();
  const currentUser = useCurrentUser();
  const threadQuery = useAdminSupportThreadDetail(threadId);
  const staffQuery = useAdminStaffOptions();
  const replyMutation = useReplySupportThreadMutation(threadId);
  const updateMutation = useUpdateSupportThreadMutation(threadId);

  const [messages, setMessages] = useState<SupportMessageRead[]>([]);
  const [liveStatus, setLiveStatus] = useState<string | null>(null);
  const [liveAssignedTo, setLiveAssignedTo] = useState<string | null | undefined>(undefined);
  const [sseState, setSseState] = useState<"connecting" | "live" | "offline">("connecting");
  const [replyBody, setReplyBody] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!threadQuery.data) return;
    setMessages(threadQuery.data.messages ?? []);
    setLiveStatus(threadQuery.data.status);
    setLiveAssignedTo(threadQuery.data.assigned_to ?? null);
  }, [threadQuery.data]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    const controller = new AbortController();
    setSseState("connecting");

    void streamSSE({
      path: `/api/v1/admin/support/threads/${threadId}/stream`,
      method: "GET",
      signal: controller.signal,
      onOpen: () => setSseState("live"),
      onEvent: (event) => {
        if (event.event === "connected") {
          setSseState("live");
        } else if (event.event === "message") {
          const incoming = event.data as SupportMessageRead;
          if (!incoming?.id) return;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
          );
        } else if (event.event === "status") {
          const data = event.data as { status?: string; assigned_to?: string | null };
          if (data?.status) setLiveStatus(data.status);
          if ("assigned_to" in data) setLiveAssignedTo(data.assigned_to ?? null);
        }
      },
      onError: () => {
        if (!controller.signal.aborted) setSseState("offline");
      },
    }).catch(() => {
      if (!controller.signal.aborted) setSseState("offline");
    });

    return () => {
      controller.abort();
    };
  }, [threadId]);

  async function handleSend() {
    const body = replyBody.trim();
    if (!body) return;
    try {
      const created = await replyMutation.mutateAsync({ body });
      setMessages((prev) =>
        prev.some((m) => m.id === created.id) ? prev : [...prev, created],
      );
      setReplyBody("");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to send reply", "উত্তর পাঠানো যায়নি", locale),
      );
    }
  }

  async function handleStatusChange(nextStatus: SupportThreadStatus) {
    try {
      await updateMutation.mutateAsync({ status: nextStatus });
      setLiveStatus(nextStatus);
      toast.success(pickLang("Status updated", "স্ট্যাটাস আপডেট হয়েছে", locale));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to update status", "স্ট্যাটাস আপডেট করা যায়নি", locale),
      );
    }
  }

  async function handleAssign(value: string) {
    const assignedTo = value === UNASSIGNED_VALUE ? null : value;
    try {
      await updateMutation.mutateAsync({ assigned_to: assignedTo });
      setLiveAssignedTo(assignedTo);
      toast.success(pickLang("Assignment updated", "অ্যাসাইনমেন্ট আপডেট হয়েছে", locale));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to assign", "অ্যাসাইন করা যায়নি", locale),
      );
    }
  }

  if (threadQuery.isLoading) {
    return (
      <div className="space-y-4 p-5">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (threadQuery.isError || !threadQuery.data) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState
          icon={<AlertCircle size={22} className="text-[#9F2A34]" />}
          title={pickLang("Could not load conversation", "কথোপকথন লোড করা যায়নি", locale)}
          description={
            threadQuery.error instanceof Error
              ? threadQuery.error.message
              : pickLang("Please try again.", "আবার চেষ্টা করুন।", locale)
          }
          action={
            <Button size="sm" variant="secondary" onClick={() => void threadQuery.refetch()}>
              <RefreshCw size={14} />
              {pickLang("Retry", "আবার চেষ্টা", locale)}
            </Button>
          }
        />
      </div>
    );
  }

  const thread = threadQuery.data;
  const activeStatus = liveStatus || thread.status;
  const assignedValue =
    (liveAssignedTo !== undefined ? liveAssignedTo : thread.assigned_to) ||
    UNASSIGNED_VALUE;
  const isClosed = activeStatus === "closed";

  const staffList = staffQuery.data ?? [];

  return (
    <div className="flex h-full min-h-[540px] flex-col">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7E0D6] bg-white px-4 py-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold text-[#1F1A17]">
              {thread.subject}
            </h2>
            <StatusBadge status={activeStatus} domain="support" locale={locale} />
            <Badge
              variant={sseState === "live" ? "success" : "default"}
              className="gap-1 text-[10px]"
            >
              {sseState === "live" ? <Wifi size={11} /> : <WifiOff size={11} />}
              {sseState === "live"
                ? pickLang("Live", "লাইভ", locale)
                : sseState === "connecting"
                  ? pickLang("Connecting", "যুক্ত হচ্ছে", locale)
                  : pickLang("Offline", "অফলাইন", locale)}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#6F655E]">
            <span className="font-medium text-[#1F1A17]">{thread.customer_name}</span>
            {thread.customer_phone ? (
              <a
                href={toTelHref(thread.customer_phone)}
                className="inline-flex items-center gap-1 font-mono text-[#5B2333] hover:underline"
              >
                <Phone size={12} />
                {thread.customer_phone}
              </a>
            ) : null}
            {thread.order_number ? (
              <Badge variant="accent" className="font-mono text-[10px]">
                #{thread.order_number}
              </Badge>
            ) : null}
          </div>
        </div>

        <Can permission="support:reply">
          <div className="flex flex-wrap items-center gap-2">
            {staffList.length > 0 ? (
              <div className="w-40">
                <Select value={assignedValue} onValueChange={(v) => void handleAssign(v)}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UNASSIGNED_VALUE}>
                      {pickLang("Unassigned", "কেউ নয়", locale)}
                    </SelectItem>
                    {staffList.map((staff) => (
                      <SelectItem key={staff.id} value={staff.id}>
                        {staff.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : currentUser ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => void handleAssign(currentUser.id)}
              >
                <UserCheck size={14} />
                {pickLang("Assign to me", "আমাকে দিন", locale)}
              </Button>
            ) : null}

            <div className="w-36">
              <Select
                value={activeStatus}
                onValueChange={(v) => void handleStatusChange(v as SupportThreadStatus)}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {THREAD_STATUSES.map((st) => (
                    <SelectItem key={st.value} value={st.value}>
                      {pickLang(st.en, st.bn, locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {activeStatus !== "resolved" && activeStatus !== "closed" ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-8 border-[#BFE0CE] text-[#216E4E] hover:bg-[#EAF5EF]"
                onClick={() => void handleStatusChange("resolved")}
              >
                <CheckCircle2 size={14} />
                {pickLang("Resolve", "সমাধান", locale)}
              </Button>
            ) : null}
          </div>
        </Can>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF8F5] p-4">
        {messages.map((msg) => {
          const isAdmin = msg.sender_type === "admin" || msg.sender_type === "staff";
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isAdmin ? "items-end" : "items-start"}`}
            >
              <div
                className={
                  isAdmin
                    ? "max-w-[78%] rounded-2xl rounded-br-sm bg-[#5B2333] px-4 py-2.5 text-sm text-white"
                    : "max-w-[78%] rounded-2xl rounded-bl-sm border border-[#E7E0D6] bg-white px-4 py-2.5 text-sm text-[#1F1A17]"
                }
              >
                <p className="whitespace-pre-wrap leading-relaxed">{msg.body}</p>
              </div>
              <span className="mt-1 px-1 text-[10px] text-[#8E847C]">
                {isAdmin
                  ? pickLang("Staff", "টিম আয়না", locale)
                  : thread.customer_name}{" "}
                · {formatDateTime(msg.created_at, locale)}
              </span>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <Can permission="support:reply">
        <div className="border-t border-[#E7E0D6] bg-white p-3">
          {isClosed ? (
            <p className="text-center text-xs text-[#6F655E]">
              {pickLang(
                "This thread is closed. Reopen the status to send another reply.",
                "এই থ্রেডটি বন্ধ আছে। উত্তর দিতে স্ট্যাটাস পরিবর্তন করে খুলুন।",
                locale,
              )}
            </p>
          ) : (
            <div className="flex items-end gap-2">
              <Textarea
                rows={2}
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder={pickLang(
                  "Write a reply… (Ctrl+Enter to send)",
                  "উত্তর লিখুন… (Ctrl+Enter চেপে পাঠান)",
                  locale,
                )}
                className="min-h-[56px] flex-1 resize-none"
              />
              <Button
                type="button"
                disabled={!replyBody.trim() || replyMutation.isPending}
                onClick={() => void handleSend()}
              >
                <Send size={15} />
                {pickLang("Send", "পাঠান", locale)}
              </Button>
            </div>
          )}
        </div>
      </Can>
    </div>
  );
}
