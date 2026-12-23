"use client";

import { getAppUrls, useSession } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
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
} from "@iona/ui";
import { formatDate, formatMoney, pickLang } from "@iona/utils";
import { ArrowRight, Package, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useMyOrders } from "../hooks/use-orders";

const ORDER_FILTER_OPTIONS = [
  { value: "all", bn: "সব অবস্থা", en: "All statuses" },
  { value: "pending", bn: "অপেক্ষমাণ", en: "Pending" },
  { value: "confirmed", bn: "নিশ্চিত", en: "Confirmed" },
  { value: "processing", bn: "প্রস্তুত হচ্ছে", en: "Processing" },
  { value: "shipped", bn: "পাঠানো হয়েছে", en: "Shipped" },
  { value: "delivered", bn: "পৌঁছে গেছে", en: "Delivered" },
  { value: "cancelled", bn: "বাতিল", en: "Cancelled" },
  { value: "returned", bn: "ফেরত এসেছে", en: "Returned" },
];

export function OrdersListView() {
  const { locale } = useSession();
  const storeUrl = getAppUrls().store;
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, isError, refetch } = useMyOrders(page, 10);

  const filteredItems = useMemo(() => {
    const items = data?.items ?? [];
    const q = search.trim().toLowerCase();
    return items.filter((order) => {
      if (statusFilter !== "all" && order.status.toLowerCase() !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.order_number.toLowerCase().includes(q) ||
        order.customer_phone.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q)
      );
    });
  }, [data?.items, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("My Orders", "আমার অর্ডার", locale)}
          </h2>
          <p className="text-sm text-[#6F655E]">
            {pickLang(
              "View order history, track delivery progress, and manage pending payments.", "আপনার সকল অর্ডারের তালিকা, ডেলিভারি অবস্থা ও পেমেন্ট তথ্য দেখুন।", locale,
            )}
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-[#E7E0D6] bg-white">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#8E847C]"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={pickLang(
                "Search by order number or phone…", "অর্ডার নং বা মোবাইল নম্বর দিয়ে খুঁজুন…", locale,
              )}
              className="pl-9"
            />
          </div>
          <div className="w-full sm:w-52">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ORDER_FILTER_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {pickLang(opt.en, opt.bn, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      <Card className="border-[#E7E0D6] bg-white">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : isError ? (
            <div className="p-6">
              <EmptyState
                title={pickLang("Could not load orders", "অর্ডার লোড করা যায়নি", locale)}
                description={pickLang(
                  "Please check your connection and try again.", "ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।", locale,
                )}
                action={
                  <Button variant="secondary" size="sm" onClick={() => refetch()}>
                    {pickLang("Retry", "আবার চেষ্টা করুন", locale)}
                  </Button>
                }
              />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Package size={22} />}
                title={
                  search || statusFilter !== "all"
                    ? pickLang("No matching orders", "কোনো মিল পাওয়া যায়নি", locale)
                    : pickLang("No orders yet", "এখনো কোনো অর্ডার নেই", locale)
                }
                description={
                  search || statusFilter !== "all"
                    ? pickLang(
                        "Try clearing your search or selecting a different status filter.", "অন্য ফিল্টার নির্বাচন করে আবার দেখুন।", locale,
                      )
                    : pickLang(
                        "When you place an order at Iona, it will appear right here.", "আয়না থেকে অর্ডার করলে তা এখানে দেখতে পাবেন।", locale,
                      )
                }
                action={
                  search || statusFilter !== "all" ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("all");
                      }}
                    >
                      {pickLang("Clear filters", "ফিল্টার মুছুন", locale)}
                    </Button>
                  ) : (
                    <Button asChild size="sm">
                      <a href={`${storeUrl}/products`}>
                        {pickLang("Browse Products", "পণ্য দেখুন", locale)}
                      </a>
                    </Button>
                  )
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-[#E7E0D6] hover:bg-transparent">
                      <TableHead>{pickLang("Order Number", "অর্ডার নং", locale)}</TableHead>
                      <TableHead>{pickLang("Date", "তারিখ", locale)}</TableHead>
                      <TableHead>{pickLang("Status", "অবস্থা", locale)}</TableHead>
                      <TableHead>{pickLang("Payment", "পেমেন্ট", locale)}</TableHead>
                      <TableHead className="text-right">
                        {pickLang("Total", "মোট", locale)}
                      </TableHead>
                      <TableHead className="text-right">
                        {pickLang("COD Due", "বাকি (COD)", locale)}
                      </TableHead>
                      <TableHead className="text-right" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((order) => (
                      <TableRow key={order.id} className="border-[#E7E0D6]">
                        <TableCell className="font-mono text-xs font-semibold text-[#1F1A17]">
                          {order.order_number}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-[#6F655E]">
                          {formatDate(order.created_at, locale)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={order.status}
                            domain="order"
                            locale={locale}
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={order.payment_status}
                            domain="payment"
                            locale={locale}
                          />
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-right text-sm font-medium text-[#1F1A17] tabular-nums">
                          {formatMoney(order.total, { locale })}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs text-[#6F655E] tabular-nums">
                          {formatMoney(order.cod_due, { locale })}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button asChild variant="ghost" size="sm">
                            <Link
                              href={`/orders/${encodeURIComponent(order.order_number)}`}
                            >
                              {pickLang("View", "বিস্তারিত", locale)}
                              <ArrowRight size={14} />
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-[#E7E0D6] md:hidden">
                {filteredItems.map((order) => (
                  <Link
                    key={order.id}
                    href={`/orders/${encodeURIComponent(order.order_number)}`}
                    className="block p-4 transition-colors hover:bg-[#FAF8F5]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#1F1A17]">
                          {order.order_number}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6F655E]">
                          {formatDate(order.created_at, locale)}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-[#1F1A17] tabular-nums">
                        {formatMoney(order.total, { locale })}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <StatusBadge
                        status={order.status}
                        domain="order"
                        locale={locale}
                      />
                      <StatusBadge
                        status={order.payment_status}
                        domain="payment"
                        locale={locale}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {data && data.total_pages > 1 ? (
        <Pagination
          page={data.page}
          totalPages={data.total_pages}
          totalItems={data.total}
          onPageChange={setPage}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
