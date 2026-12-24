"use client";

import { PageHeader } from "@/modules/shell";
import type { OrderStatus } from "@iona/api-client";
import { Can, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Input,
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  getStatusLabel,
} from "@iona/ui";
import { formatCount, formatDateTime, formatMoney, pickLang, toTelHref } from "@iona/utils";
import { Download, Eye, Phone, Plus, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  downloadOrdersCsv,
  useBulkUpdateOrderStatus,
  useOrdersList,
} from "../hooks/use-orders";
import {
  ALLOWED_ORDER_TRANSITIONS,
  ORDER_SOURCES,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  getSourceLabel,
} from "../utils";

export function OrdersListView() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") ?? "all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [source, setSource] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<OrderStatus>("confirmed");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const filters = {
    search: debouncedSearch || undefined,
    status: status === "all" ? undefined : status,
    payment_status: paymentStatus === "all" ? undefined : paymentStatus,
    source: source === "all" ? undefined : source,
    created_from: dateFrom ? `${dateFrom}T00:00:00+06:00` : undefined,
    created_to: dateTo ? `${dateTo}T23:59:59+06:00` : undefined,
    page,
    page_size: 20,
  };

  const { data, isLoading } = useOrdersList(filters);
  const bulkUpdate = useBulkUpdateOrderStatus();

  const orders = data?.items ?? [];
  const allOnPageSelected =
    orders.length > 0 && orders.every((o) => selectedIds.includes(o.id));

  const toggleAllOnPage = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !orders.some((o) => o.id === id)));
    } else {
      const merged = new Set([...selectedIds, ...orders.map((o) => o.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("all");
    setPaymentStatus("all");
    setSource("all");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const hasFilters =
    Boolean(debouncedSearch) ||
    status !== "all" ||
    paymentStatus !== "all" ||
    source !== "all" ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadOrdersCsv({
        status: status === "all" ? undefined : status,
        payment_status: paymentStatus === "all" ? undefined : paymentStatus,
        source: source === "all" ? undefined : source,
      });
    } finally {
      setExporting(false);
    }
  };

  const handleBulkApply = async () => {
    if (selectedIds.length === 0) return;
    await bulkUpdate.mutateAsync({
      order_ids: selectedIds,
      status: bulkStatus,
    });
    setSelectedIds([]);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={pickLang("Orders", "অর্ডার তালিকা", locale)}
        description={pickLang(
          "Manage website, phone, and Facebook orders with bulk updates and CSV export.",
          "ওয়েবসাইট, ফোন ও ফেসবুক অর্ডার পরিচালনা, বাল্ক আপডেট ও CSV এক্সপোর্ট।",
          locale,
        )}
        actions={
          <>
            <Can permission="order:export">
              <Button variant="secondary" size="sm" onClick={handleExport} disabled={exporting}>
                <Download size={15} strokeWidth={1.6} />
                {exporting
                  ? pickLang("Exporting…", "এক্সপোর্ট হচ্ছে…", locale)
                  : pickLang("Export CSV", "CSV এক্সপোর্ট", locale)}
              </Button>
            </Can>
            <Can permission="order:create">
              <Link href="/orders/new">
                <Button size="sm">
                  <Plus size={15} strokeWidth={1.8} />
                  {pickLang("Manual Order", "ম্যানুয়াল অর্ডার", locale)}
                </Button>
              </Link>
            </Can>
          </>
        }
      />

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#8E847C]"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={pickLang(
                "Order #, customer name or phone…",
                "অর্ডার নম্বর, নাম বা ফোন নম্বর…",
                locale,
              )}
              className="pl-9"
            />
          </div>

          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder={pickLang("Order status", "অর্ডার স্ট্যাটাস", locale)} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {pickLang("All statuses", "সব স্ট্যাটাস", locale)}
              </SelectItem>
              {ORDER_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {getStatusLabel(opt, "order", locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={paymentStatus}
            onValueChange={(v) => {
              setPaymentStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder={pickLang("Payment", "পেমেন্ট", locale)} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {pickLang("All payments", "সব পেমেন্ট", locale)}
              </SelectItem>
              {PAYMENT_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {pickLang(opt.en, opt.bn, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={source}
            onValueChange={(v) => {
              setSource(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-[150px]">
              <SelectValue placeholder={pickLang("Source", "উৎস", locale)} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {pickLang("All sources", "সব উৎস", locale)}
              </SelectItem>
              {ORDER_SOURCES.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {pickLang(opt.en, opt.bn, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              aria-label={pickLang("From date", "শুরু তারিখ", locale)}
              className="min-w-0 text-xs sm:w-[140px]"
            />
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              aria-label={pickLang("To date", "শেষ তারিখ", locale)}
              className="min-w-0 text-xs sm:w-[140px]"
            />
          </div>
        </div>

        {hasFilters ? (
          <div className="mt-3 flex justify-end">
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X size={14} />
              {pickLang("Clear filters", "ফিল্টার মুছুন", locale)}
            </Button>
          </div>
        ) : null}
      </Card>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 ? (
        <Can permission="order:update">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#5B2333]/25 bg-[#F9F2F4] px-4 py-2.5">
            <div className="text-sm font-medium text-[#5B2333] tabular-nums">
              {pickLang(
                `${formatCount(selectedIds.length, locale)} order(s) selected`,
                `${formatCount(selectedIds.length, locale)} টি অর্ডার নির্বাচিত`,
                locale,
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={bulkStatus}
                onValueChange={(v) => setBulkStatus(v as OrderStatus)}
              >
                <SelectTrigger className="h-8 w-44 bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {getStatusLabel(opt, "order", locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button size="sm" onClick={handleBulkApply} disabled={bulkUpdate.isPending}>
                {bulkUpdate.isPending
                  ? pickLang("Updating…", "আপডেট হচ্ছে…", locale)
                  : pickLang("Update Status", "স্ট্যাটাস আপডেট", locale)}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
            </div>
          </div>
        </Can>
      ) : null}

      {/* Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ShoppingBag size={20} strokeWidth={1.5} />}
              title={pickLang("No orders found", "কোনো অর্ডার পাওয়া যায়নি", locale)}
              description={pickLang(
                "Adjust filters or create a manual phone/Facebook order.",
                "ফিল্টার পরিবর্তন করুন অথবা ফোন/ফেসবুক থেকে ম্যানুয়াল অর্ডার তৈরি করুন।",
                locale,
              )}
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={allOnPageSelected}
                    onCheckedChange={toggleAllOnPage}
                    aria-label={pickLang("Select all", "সব নির্বাচন", locale)}
                  />
                </TableHead>
                <TableHead>{pickLang("Order", "অর্ডার", locale)}</TableHead>
                <TableHead>{pickLang("Customer", "গ্রাহক", locale)}</TableHead>
                <TableHead>{pickLang("Source", "উৎস", locale)}</TableHead>
                <TableHead>{pickLang("Status", "স্ট্যাটাস", locale)}</TableHead>
                <TableHead>{pickLang("Payment", "পেমেন্ট", locale)}</TableHead>
                <TableHead className="text-right">{pickLang("Total", "মোট", locale)}</TableHead>
                <TableHead className="text-right">{pickLang("COD Due", "বকেয়া COD", locale)}</TableHead>
                <TableHead>{pickLang("Date", "তারিখ", locale)}</TableHead>
                <TableHead className="text-right">{pickLang("Actions", "অ্যাকশন", locale)}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const nextStatuses = ALLOWED_ORDER_TRANSITIONS[order.status] ?? [];
                const isRowUpdating = updatingOrderId === order.id && bulkUpdate.isPending;
                return (
                  <TableRow
                    key={order.id}
                    data-state={selectedIds.includes(order.id) ? "selected" : undefined}
                  >
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(order.id)}
                      onCheckedChange={() => toggleOne(order.id)}
                      aria-label={order.order_number}
                    />
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-mono text-xs font-semibold text-[#5B2333] hover:underline"
                    >
                      {order.order_number}
                    </Link>
                    {(order.contact_attempts ?? 0) > 0 ? (
                      <div className="mt-0.5 text-[11px] text-[#8E847C] tabular-nums">
                        {pickLang("Calls", "কল", locale)}: {formatCount(order.contact_attempts ?? 0, locale)}
                      </div>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-medium text-[#1F1A17]">
                      {order.customer_name}
                    </div>
                    <a
                      href={toTelHref(order.customer_phone)}
                      className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#6F655E] hover:text-[#5B2333] tabular-nums"
                    >
                      <Phone size={11} />
                      {order.customer_phone}
                    </a>
                  </TableCell>
                  <TableCell>
                    <Badge variant="default" className="text-[11px]">
                      {getSourceLabel(order.source, locale)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} domain="order" locale={locale} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={order.payment_status}
                      domain="payment"
                      locale={locale}
                    />
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatMoney(order.total, { locale })}
                  </TableCell>
                  <TableCell className="text-right text-xs text-[#6F655E] tabular-nums">
                    {formatMoney(order.cod_due, { locale })}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-[#6F655E]">
                    {formatDateTime(order.created_at, locale)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Can permission="order:update">
                        {nextStatuses.length > 0 ? (
                          <Select
                            value=""
                            disabled={isRowUpdating}
                            onValueChange={(nextStatus) => {
                              setUpdatingOrderId(order.id);
                              bulkUpdate.mutate(
                                {
                                  order_ids: [order.id],
                                  status: nextStatus as OrderStatus,
                                },
                                {
                                  onSettled: () => setUpdatingOrderId(null),
                                },
                              );
                            }}
                          >
                            <SelectTrigger className="h-8 w-[136px] text-xs">
                              <SelectValue
                                placeholder={
                                  isRowUpdating
                                    ? pickLang("Updating…", "আপডেট হচ্ছে…", locale)
                                    : pickLang("Update…", "বদলান…", locale)
                                }
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {nextStatuses.map((next) => (
                                <SelectItem key={next} value={next}>
                                  {getStatusLabel(next, "order", locale)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : null}
                      </Can>
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link
                          href={`/orders/${order.id}`}
                          aria-label={pickLang("View order", "অর্ডার দেখুন", locale)}
                        >
                          <Eye size={15} />
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                );
              })}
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
    </div>
  );
}
