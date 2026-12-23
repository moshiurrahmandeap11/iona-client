"use client";

import { PageHeader } from "@/modules/shell";
import type { AuditLogRead } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Input,
  Pagination,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@iona/ui";
import { formatDateTime, pickLang } from "@iona/utils";
import { Eye, History, X } from "lucide-react";
import { useState } from "react";
import { useAuditLogs } from "../hooks/use-audit-logs";

export function AuditLogsView() {
  const { locale } = useLocale();
  const [actorId, setActorId] = useState("");
  const [entityType, setEntityType] = useState("");
  const [action, setAction] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AuditLogRead | null>(null);

  const { data, isLoading } = useAuditLogs({
    actor_id: actorId.trim() || undefined,
    entity_type: entityType.trim() || undefined,
    action: action.trim() || undefined,
    date_from: dateFrom ? `${dateFrom}T00:00:00+06:00` : undefined,
    date_to: dateTo ? `${dateTo}T23:59:59+06:00` : undefined,
    page,
  });

  const logs = data?.items ?? [];
  const hasFilters = Boolean(actorId || entityType || action || dateFrom || dateTo);

  return (
    <div className="space-y-5">
      <PageHeader
        title={pickLang("Audit Logs", "অডিট লগ", locale)}
        description={pickLang(
          "Append-only history of admin mutations with before/after JSON snapshots.",
          "সব অ্যাডমিন পরিবর্তনের অপরিবর্তনীয় ইতিহাস ও Before/After JSON পার্থক্য।",
          locale,
        )}
      />

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <Input
            value={actorId}
            onChange={(e) => {
              setActorId(e.target.value);
              setPage(1);
            }}
            placeholder={pickLang("Actor ID…", "অ্যাক্টর আইডি…", locale)}
            className="font-mono text-xs"
          />
          <Input
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
              setPage(1);
            }}
            placeholder={pickLang("Entity (order, payment, role…)", "এনটিটি (order, payment…)", locale)}
            className="text-xs"
          />
          <Input
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
            placeholder={pickLang("Action (verify, update…)", "অ্যাকশন (verify, update…)", locale)}
            className="text-xs"
          />
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="text-xs"
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="text-xs"
          />
        </div>
        {hasFilters ? (
          <div className="mt-3 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setActorId("");
                setEntityType("");
                setAction("");
                setDateFrom("");
                setDateTo("");
                setPage(1);
              }}
            >
              <X size={14} />
              {pickLang("Clear", "মুছুন", locale)}
            </Button>
          </div>
        ) : null}
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<History size={20} />}
              title={pickLang("No audit logs found", "কোনো অডিট লগ পাওয়া যায়নি", locale)}
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{pickLang("Time", "সময়", locale)}</TableHead>
                <TableHead>{pickLang("Action", "অ্যাকশন", locale)}</TableHead>
                <TableHead>{pickLang("Entity", "এনটিটি", locale)}</TableHead>
                <TableHead>{pickLang("Actor", "ব্যবহারকারী", locale)}</TableHead>
                <TableHead>{pickLang("IP", "IP", locale)}</TableHead>
                <TableHead className="text-right">{pickLang("Diff", "বিস্তারিত", locale)}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap text-xs text-[#6F655E]">
                    {formatDateTime(log.created_at, locale)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="brand" className="font-mono text-[11px]">
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    <span className="font-medium text-[#1F1A17]">{log.entity_type}</span>
                    {log.entity_id ? (
                      <span className="ml-1.5 font-mono text-[11px] text-[#8E847C]">
                        {log.entity_id.slice(0, 8)}…
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-[#6F655E]">
                    {log.actor_id ? `${log.actor_id.slice(0, 8)}…` : "system"}
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-[#8E847C]">
                    {log.ip_address || "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setSelected(log)}>
                      <Eye size={14} />
                      {pickLang("Inspect", "দেখুন", locale)}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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

      {/* Side-by-side JSON Diff Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-mono text-base">
              {selected?.action} — {selected?.entity_type}
            </DialogTitle>
            <DialogDescription>
              {selected ? `${formatDateTime(selected.created_at, locale)} · ID: ${selected.entity_id || "—"}` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#9F2A34]">
                {pickLang("Before", "আগে (Before)", locale)}
              </p>
              <pre className="max-h-96 overflow-auto rounded-lg border border-[#E7E0D6] bg-[#FBF4F5] p-3 font-mono text-[11px] leading-relaxed text-[#1F1A17]">
                {JSON.stringify(selected?.before ?? null, null, 2)}
              </pre>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#216E4E]">
                {pickLang("After", "পরে (After)", locale)}
              </p>
              <pre className="max-h-96 overflow-auto rounded-lg border border-[#E7E0D6] bg-[#F2F8F4] p-3 font-mono text-[11px] leading-relaxed text-[#1F1A17]">
                {JSON.stringify(selected?.after ?? null, null, 2)}
              </pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
