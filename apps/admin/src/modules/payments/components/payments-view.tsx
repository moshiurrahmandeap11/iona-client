"use client";

import { PageHeader } from "@/modules/shell";
import { Can, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CopyButton,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Label,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@iona/ui";
import {
  formatCount,
  formatDateTime,
  formatMoney,
  pickLang,
  toTelHref,
} from "@iona/utils";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Phone,
  PhoneCall,
  RotateCcw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  useCollectCodPayment,
  useLogPaymentContact,
  usePaymentsList,
  usePendingBkashPayments,
  useRefundPayment,
  useRejectPayment,
  useVerifyPayment,
} from "../hooks/use-payments";

export function PaymentsView() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(
    searchParams.get("tab") === "all" ? "all" : "pending",
  );
  const [pendingPage, setPendingPage] = useState(1);
  const [allPage, setAllPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  // Modals
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [refundTarget, setRefundTarget] = useState<string | null>(null);
  const [refundNote, setRefundNote] = useState("");
  const [contactTarget, setContactTarget] = useState<{
    orderId: string;
    orderNumber: string;
    customerName: string;
  } | null>(null);
  const [contactNote, setContactNote] = useState("");

  const { data: pendingData, isLoading: loadingPending } =
    usePendingBkashPayments(pendingPage);
  const { data: allData, isLoading: loadingAll } = usePaymentsList({
    status: statusFilter === "all" ? undefined : statusFilter,
    method: methodFilter === "all" ? undefined : methodFilter,
    page: allPage,
  });

  const verifyPayment = useVerifyPayment();
  const rejectPayment = useRejectPayment();
  const collectCod = useCollectCodPayment();
  const refundPayment = useRefundPayment();
  const logContact = useLogPaymentContact();

  const pendingItems = pendingData?.items ?? [];
  const allItems = allData?.items ?? [];

  const handleRejectSubmit = async () => {
    if (!rejectTarget || !rejectReason.trim()) return;
    await rejectPayment.mutateAsync({
      paymentId: rejectTarget,
      reason: rejectReason.trim(),
    });
    setRejectTarget(null);
    setRejectReason("");
  };

  const handleRefundSubmit = async () => {
    if (!refundTarget) return;
    await refundPayment.mutateAsync({
      paymentId: refundTarget,
      note: refundNote.trim() || undefined,
    });
    setRefundTarget(null);
    setRefundNote("");
  };

  const handleContactSubmit = async () => {
    if (!contactTarget || !contactNote.trim()) return;
    await logContact.mutateAsync({
      orderId: contactTarget.orderId,
      note: contactNote.trim(),
    });
    setContactTarget(null);
    setContactNote("");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={pickLang("Payments & bKash Verification", "পেমেন্ট ও বিকাশ যাচাই", locale)}
        description={pickLang(
          "Verify bKash Personal Send Money TrxIDs, call customers directly, collect COD, and record refunds.",
          "বিকাশ পার্সোনাল TrxID মিলিয়ে যাচাই করুন, প্রয়োজনে সরাসরি গ্রাহককে কল করুন এবং COD ও রিফান্ড পরিচালনা করুন।",
          locale,
        )}
      />

      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            {pickLang("Pending Verification", "যাচাই বাকি", locale)}
            {(pendingData?.total ?? 0) > 0 ? (
              <span className="ml-1.5 rounded-full bg-[#9F2A34]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#9F2A34] tabular-nums">
                {formatCount(pendingData?.total ?? 0, locale)}
              </span>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="all">
            {pickLang("All Payments", "সব পেমেন্ট", locale)}
          </TabsTrigger>
        </TabsList>

        {/* Pending Verification Queue */}
        <TabsContent value="pending" className="space-y-4">
          {loadingPending ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          ) : pendingItems.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 size={22} className="text-[#216E4E]" />}
              title={pickLang("All bKash payments verified", "সব বিকাশ পেমেন্ট যাচাই সম্পন্ন", locale)}
              description={pickLang(
                "New customer Send Money submissions will appear here immediately.",
                "নতুন বিকাশ TrxID জমা পড়লে সাথে সাথে এখানে দেখা যাবে।",
                locale,
              )}
            />
          ) : (
            <div className="space-y-3">
              {pendingItems.map((item) => (
                <Card key={item.id} className="border-[#E7D8B9]">
                  <div className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/orders/${item.order_id}`}
                          className="font-mono text-xs font-semibold text-[#5B2333] hover:underline"
                        >
                          {item.order_number}
                        </Link>
                        <StatusBadge
                          status={item.order_status}
                          domain="order"
                          locale={locale}
                        />
                        <Badge variant="accent" className="tabular-nums">
                          <PhoneCall size={11} />
                          {pickLang("Calls", "কল", locale)}:{" "}
                          {formatCount(item.contact_attempts ?? 0, locale)}
                        </Badge>
                        <span className="text-xs text-[#8E847C]">
                          {formatDateTime(item.created_at, locale)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
                        <div>
                          <span className="text-xs text-[#6F655E]">
                            {pickLang("Customer: ", "গ্রাহক: ", locale)}
                          </span>
                          <span className="text-sm font-semibold text-[#1F1A17]">
                            {item.customer_name}
                          </span>
                        </div>
                        <a
                          href={toTelHref(item.customer_phone)}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#FAF8F5] px-2 py-0.5 text-sm font-semibold text-[#5B2333] border border-[#E7E0D6] hover:border-[#5B2333] tabular-nums"
                        >
                          <Phone size={13} />
                          {item.customer_phone}
                        </a>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="rounded-lg bg-[#FAF8F5] px-2.5 py-1.5 border border-[#EFEAE2]">
                          <span className="text-[#6F655E]">
                            {pickLang("Sender: ", "সেন্ডার: ", locale)}
                          </span>
                          <span className="font-mono font-semibold text-[#1F1A17]">
                            {item.bkash_sender_number || "—"}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 rounded-lg bg-[#FBF7EE] px-2.5 py-1.5 border border-[#E7D8B9]">
                          <span className="text-[#6F655E]">TrxID:</span>
                          <span className="font-mono text-sm font-bold text-[#1F1A17]">
                            {item.bkash_trx_id || "—"}
                          </span>
                          {item.bkash_trx_id ? (
                            <CopyButton
                              value={item.bkash_trx_id}
                              size="icon-sm"
                              variant="ghost"
                              locale={locale}
                            />
                          ) : null}
                        </div>

                        <div className="rounded-lg bg-[#EAF5EF] px-2.5 py-1.5 font-serif text-base font-semibold text-[#216E4E] tabular-nums">
                          {formatMoney(item.amount, { locale })}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Can permission="order:update">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setContactTarget({
                              orderId: item.order_id,
                              orderNumber: item.order_number,
                              customerName: item.customer_name,
                            })
                          }
                        >
                          <PhoneCall size={14} />
                          {pickLang("Log Call", "কল নোট", locale)}
                        </Button>
                      </Can>

                      <Can permission="payment:verify">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setRejectTarget(item.id)}
                          disabled={rejectPayment.isPending}
                        >
                          <XCircle size={14} />
                          {pickLang("Reject", "প্রত্যাখ্যান", locale)}
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => verifyPayment.mutate(item.id)}
                          disabled={verifyPayment.isPending}
                        >
                          <CheckCircle2 size={14} />
                          {pickLang("Verify", "যাচাই করুন", locale)}
                        </Button>
                      </Can>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {pendingData && pendingData.total_pages > 1 ? (
            <Pagination
              page={pendingPage}
              totalPages={pendingData.total_pages}
              totalItems={pendingData.total}
              onPageChange={setPendingPage}
              locale={locale}
            />
          ) : null}
        </TabsContent>

        {/* All Payments Tab */}
        <TabsContent value="all" className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-wrap gap-3">
              <Select
                value={methodFilter}
                onValueChange={(v) => {
                  setMethodFilter(v);
                  setAllPage(1);
                }}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {pickLang("All methods", "সব পদ্ধতি", locale)}
                  </SelectItem>
                  <SelectItem value="bkash_manual">bKash Manual</SelectItem>
                  <SelectItem value="cod">Cash on Delivery (COD)</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setAllPage(1);
                }}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {pickLang("All statuses", "সব স্ট্যাটাস", locale)}
                  </SelectItem>
                  <SelectItem value="pending_verification">
                    {pickLang("Pending verify", "যাচাই বাকি", locale)}
                  </SelectItem>
                  <SelectItem value="pending">
                    {pickLang("Pending", "অপেক্ষমাণ", locale)}
                  </SelectItem>
                  <SelectItem value="verified">
                    {pickLang("Verified", "যাচাইকৃত", locale)}
                  </SelectItem>
                  <SelectItem value="paid">
                    {pickLang("Paid", "পরিশোধিত", locale)}
                  </SelectItem>
                  <SelectItem value="rejected">
                    {pickLang("Rejected", "প্রত্যাখ্যাত", locale)}
                  </SelectItem>
                  <SelectItem value="refunded">
                    {pickLang("Refunded", "রিফান্ডেড", locale)}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          <Card className="overflow-hidden">
            {loadingAll ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : allItems.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<CreditCard size={20} />}
                  title={pickLang("No payments found", "কোনো পেমেন্ট পাওয়া যায়নি", locale)}
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{pickLang("Order", "অর্ডার", locale)}</TableHead>
                    <TableHead>{pickLang("Method", "পদ্ধতি", locale)}</TableHead>
                    <TableHead>{pickLang("Sender / TrxID", "সেন্ডার / TrxID", locale)}</TableHead>
                    <TableHead>{pickLang("Status", "স্ট্যাটাস", locale)}</TableHead>
                    <TableHead className="text-right">{pickLang("Amount", "পরিমাণ", locale)}</TableHead>
                    <TableHead>{pickLang("Date", "তারিখ", locale)}</TableHead>
                    <TableHead className="text-right">{pickLang("Actions", "অ্যাকশন", locale)}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allItems.map((p) => {
                    const canCollectCod =
                      p.method === "cod" &&
                      p.status !== "verified" &&
                      p.status !== "paid" &&
                      p.status !== "refunded";
                    const canRefund =
                      p.status === "verified" || p.status === "paid";

                    return (
                      <TableRow key={p.id}>
                        <TableCell>
                          <Link
                            href={`/orders/${p.order_id}`}
                            className="font-mono text-xs font-medium text-[#5B2333] hover:underline"
                          >
                            {p.order_id.slice(0, 8)}…
                          </Link>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs font-semibold uppercase">{p.method}</div>
                          <div className="text-[11px] text-[#8E847C]">{p.purpose}</div>
                        </TableCell>
                        <TableCell className="text-xs">
                          {p.bkash_trx_id ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-medium">{p.bkash_trx_id}</span>
                              <CopyButton
                                value={p.bkash_trx_id}
                                size="icon-sm"
                                variant="ghost"
                                locale={locale}
                              />
                            </div>
                          ) : (
                            "—"
                          )}
                          {p.bkash_sender_number ? (
                            <div className="text-[11px] text-[#6F655E]">
                              {p.bkash_sender_number}
                            </div>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={p.status} domain="payment" locale={locale} />
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {formatMoney(p.amount, { locale })}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-[#6F655E]">
                          {formatDateTime(p.created_at, locale)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            {canCollectCod ? (
                              <Can permission="payment:verify">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  disabled={collectCod.isPending}
                                  onClick={() => collectCod.mutate(p.id)}
                                >
                                  <Banknote size={13} />
                                  {pickLang("Collect COD", "COD সংগ্রহ", locale)}
                                </Button>
                              </Can>
                            ) : null}
                            {canRefund ? (
                              <Can permission="payment:refund">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setRefundTarget(p.id)}
                                >
                                  <RotateCcw size={13} />
                                  {pickLang("Refund", "রিফান্ড", locale)}
                                </Button>
                              </Can>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </Card>

          {allData && allData.total_pages > 1 ? (
            <Pagination
              page={allPage}
              totalPages={allData.total_pages}
              totalItems={allData.total}
              onPageChange={setAllPage}
              locale={locale}
            />
          ) : null}
        </TabsContent>
      </Tabs>

      {/* Reject Reason Modal */}
      <Dialog open={Boolean(rejectTarget)} onOpenChange={(o) => !o && setRejectTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{pickLang("Reject Payment", "পেমেন্ট প্রত্যাখ্যান", locale)}</DialogTitle>
            <DialogDescription>
              {pickLang(
                "Explain why this TrxID could not be verified so the customer can resubmit.",
                "কেন এই TrxID যাচাই করা যায়নি তার কারণ লিখুন।",
                locale,
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rejectReason">{pickLang("Reason *", "কারণ *", locale)}</Label>
            <Textarea
              id="rejectReason"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={pickLang("TrxID not found / amount mismatch", "TrxID পাওয়া যায়নি / টাকার পরিমাণ মেলেনি", locale)}
            />
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setRejectTarget(null)}>
              {pickLang("Cancel", "বাতিল", locale)}
            </Button>
            <Button
              variant="destructive"
              disabled={!rejectReason.trim() || rejectPayment.isPending}
              onClick={handleRejectSubmit}
            >
              {pickLang("Confirm Reject", "প্রত্যাখ্যান নিশ্চিত করুন", locale)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Refund Modal */}
      <Dialog open={Boolean(refundTarget)} onOpenChange={(o) => !o && setRefundTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{pickLang("Mark as Refunded", "রিফান্ড নিশ্চিত করুন", locale)}</DialogTitle>
            <DialogDescription>
              {pickLang(
                "Record a manual refund note (e.g., bKash TrxID).",
                "ম্যানুয়াল রিফান্ডের নোট (যেমন: বিকাশ TrxID) লিখুন।",
                locale,
              )}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={3}
            value={refundNote}
            onChange={(e) => setRefundNote(e.target.value)}
            placeholder={pickLang("Refund reference / reason…", "রিফান্ড রেফারেন্স / কারণ…", locale)}
          />
          <DialogFooter>
            <Button variant="secondary" onClick={() => setRefundTarget(null)}>
              {pickLang("Cancel", "বাতিল", locale)}
            </Button>
            <Button disabled={refundPayment.isPending} onClick={handleRefundSubmit}>
              {pickLang("Confirm Refund", "রিফান্ড নিশ্চিত করুন", locale)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contact Note Modal */}
      <Dialog open={Boolean(contactTarget)} onOpenChange={(o) => !o && setContactTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {pickLang("Log Follow-up Call", "কল নোট রাখুন", locale)}
            </DialogTitle>
            <DialogDescription>
              {contactTarget
                ? `${contactTarget.orderNumber} · ${contactTarget.customerName}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={3}
            value={contactNote}
            onChange={(e) => setContactNote(e.target.value)}
            placeholder={pickLang(
              "Customer answered, will resend correct TrxID…",
              "গ্রাহক ফোন ধরেছেন, সঠিক TrxID পাঠাবেন বলেছেন…",
              locale,
            )}
          />
          <DialogFooter>
            <Button variant="secondary" onClick={() => setContactTarget(null)}>
              {pickLang("Cancel", "বাতিল", locale)}
            </Button>
            <Button
              disabled={!contactNote.trim() || logContact.isPending}
              onClick={handleContactSubmit}
            >
              {pickLang("Save Note", "নোট সংরক্ষণ", locale)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
