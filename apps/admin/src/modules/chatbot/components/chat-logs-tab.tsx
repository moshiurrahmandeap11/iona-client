"use client";

import { useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  EmptyState,
  Pagination,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@iona/ui";
import { formatDateTime, pickLang } from "@iona/utils";
import { AlertTriangle, RefreshCw, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { useChatLogs } from "../hooks/use-chatbot";

export function ChatLogsTab() {
  const { locale } = useLocale();
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [page, setPage] = useState(1);

  const logsQuery = useChatLogs(flaggedOnly, page);
  const items = logsQuery.data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E0D6] bg-white px-4 py-3">
        <p className="text-sm text-[#6F655E]">
          {pickLang(
            "Inspect AI conversations, guardrail flags, token usage, and response latency.",
            "AI কথোপকথন, গার্ডরেল ফ্ল্যাগ, টোকেন ব্যবহার ও সময় দেখুন।",
            locale,
          )}
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#1F1A17]">
          <ShieldAlert size={15} className="text-[#9F2A34]" />
          {pickLang("Flagged only", "শুধু ফ্ল্যাগড", locale)}
          <Switch
            checked={flaggedOnly}
            onCheckedChange={(checked) => {
              setFlaggedOnly(checked);
              setPage(1);
            }}
          />
        </label>
      </div>

      {logsQuery.isLoading ? (
        <Skeleton className="h-56 w-full rounded-xl" />
      ) : logsQuery.isError ? (
        <EmptyState
          icon={<AlertTriangle size={22} className="text-[#9F2A34]" />}
          title={pickLang("Could not load chat logs", "চ্যাট লগ লোড করা যায়নি", locale)}
          description={
            logsQuery.error instanceof Error ? logsQuery.error.message : undefined
          }
          action={
            <Button size="sm" variant="secondary" onClick={() => void logsQuery.refetch()}>
              <RefreshCw size={14} />
              {pickLang("Retry", "আবার চেষ্টা", locale)}
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ShieldAlert size={22} />}
          title={
            flaggedOnly
              ? pickLang("No flagged messages", "কোনো ফ্ল্যাগড মেসেজ নেই", locale)
              : pickLang("No chat logs yet", "এখনো কোনো চ্যাট লগ নেই", locale)
          }
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{pickLang("Role", "ভূমিকা", locale)}</TableHead>
              <TableHead>{pickLang("Message", "বার্তা", locale)}</TableHead>
              <TableHead>{pickLang("Flags", "ফ্ল্যাগ", locale)}</TableHead>
              <TableHead>{pickLang("Tokens", "টোকেন", locale)}</TableHead>
              <TableHead>{pickLang("Latency", "সময়", locale)}</TableHead>
              <TableHead>{pickLang("Time", "তারিখ", locale)}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  <Badge variant={log.role === "assistant" ? "brand" : "default"}>
                    {log.role}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-md">
                  <p className="line-clamp-2 text-xs text-[#1F1A17]">{log.content}</p>
                </TableCell>
                <TableCell>
                  {log.guardrail_flags && log.guardrail_flags.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {log.guardrail_flags.map((flag, i) => (
                        <Badge key={`${flag}-${i}`} variant="danger" className="text-[10px]">
                          {flag}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-[#8E847C]">—</span>
                  )}
                </TableCell>
                <TableCell className="text-xs tabular-nums text-[#4A413B]">
                  {log.tokens_in ?? 0} / {log.tokens_out ?? 0}
                </TableCell>
                <TableCell className="text-xs tabular-nums text-[#4A413B]">
                  {log.latency_ms ?? 0} ms
                </TableCell>
                <TableCell className="text-xs text-[#6F655E]">
                  {formatDateTime(log.created_at, locale)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {logsQuery.data ? (
        <Pagination
          page={page}
          totalPages={logsQuery.data.total_pages}
          totalItems={logsQuery.data.total}
          onPageChange={setPage}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
