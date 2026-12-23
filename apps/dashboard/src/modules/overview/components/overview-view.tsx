"use client";

import { getAppUrls, useSession } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@iona/ui";
import {
  formatCount,
  formatDate,
  formatMoney,
  pickLang,
} from "@iona/utils";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Heart,
  MessageSquare,
  Package,
  Search,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useOverviewData } from "../hooks/use-overview";

export function OverviewView() {
  const { user, locale } = useSession();
  const storeUrl = getAppUrls().store;
  const {
    isLoading,
    totalOrders,
    activeOrders,
    wishlistCount,
    openSupportCount,
    unreadSupportCount,
    recentOrders,
  } = useOverviewData();

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "";

  const kpis = [
    {
      href: "/orders",
      label: pickLang("Total Orders", "মোট অর্ডার", locale),
      value: formatCount(totalOrders, locale),
      icon: Package,
      accent: "bg-[#F5ECEF] text-[#5B2333]",
    },
    {
      href: "/orders",
      label: pickLang("Active Orders", "চলমান অর্ডার", locale),
      value: formatCount(activeOrders, locale),
      icon: Clock,
      accent: "bg-[#FBF3E4] text-[#9A6B16]",
    },
    {
      href: "/wishlist",
      label: pickLang("Wishlist", "উইশলিস্ট", locale),
      value: formatCount(wishlistCount, locale),
      icon: Heart,
      accent: "bg-[#FCEBEC] text-[#9F2A34]",
    },
    {
      href: "/support",
      label: pickLang("Open Support", "খোলা সাপোর্ট", locale),
      value: formatCount(openSupportCount, locale),
      badge:
        unreadSupportCount > 0
          ? pickLang(
              `${unreadSupportCount} unread`, `${formatCount(unreadSupportCount, locale)} নতুন`, locale,
            )
          : undefined,
      icon: MessageSquare,
      accent: "bg-[#EBF2F7] text-[#2C5470]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome card */}
      <Card className="border-[#E7E0D6] bg-white">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
              {pickLang(
                firstName ? `Welcome back, ${firstName}` : "Welcome back", firstName ? `স্বাগতম, ${firstName}` : "স্বাগতম", locale,
              )}
            </h2>
            <p className="text-sm text-[#6F655E]">
              {pickLang(
                "Track your orders, manage saved addresses, and reach our support team anytime.", "আপনার অর্ডারের অবস্থা দেখুন, ঠিকানা সংরক্ষণ করুন এবং প্রয়োজনে সরাসরি সাপোর্টে কথা বলুন।", locale,
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button asChild variant="secondary" size="sm">
              <a href={`${storeUrl}/track`}>
                <Search size={15} />
                {pickLang("Track Order", "অর্ডার ট্র্যাক", locale)}
              </a>
            </Button>
            <Button asChild size="sm">
              <a href={`${storeUrl}/products`}>
                <ShoppingBag size={15} />
                {pickLang("Continue Shopping", "কেনাকাটা করুন", locale)}
                <ExternalLink size={13} />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} href={kpi.href} className="group block">
              <Card className="h-full border-[#E7E0D6] bg-white transition-colors hover:border-[#B68D40]">
                <CardContent className="flex flex-col justify-between gap-4 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex size-10 items-center justify-center rounded-xl ${kpi.accent}`}
                    >
                      <Icon size={19} strokeWidth={1.75} />
                    </div>
                    {kpi.badge ? (
                      <span className="rounded-full bg-[#5B2333] px-2 py-0.5 text-[11px] font-medium text-white tabular-nums">
                        {kpi.badge}
                      </span>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#6F655E]">{kpi.label}</p>
                    {isLoading ? (
                      <Skeleton className="mt-1.5 h-8 w-16" />
                    ) : (
                      <p className="mt-1 font-serif text-3xl font-semibold text-[#1F1A17] tabular-nums">
                        {kpi.value}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Recent orders */}
      <Card className="border-[#E7E0D6] bg-white">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-[#E7E0D6] pb-4">
          <CardTitle className="font-serif text-lg font-medium text-[#1F1A17]">
            {pickLang("Recent Orders", "সাম্প্রতিক অর্ডার", locale)}
          </CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/orders">
              {pickLang("View all", "সব দেখুন", locale)}
              <ArrowRight size={15} />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Package size={22} />}
                title={pickLang("No orders yet", "এখনো কোনো অর্ডার নেই", locale)}
                description={pickLang(
                  "Explore our curated borka, bangles, and artisan craft collection.", "আমাদের বোরকা, চুড়ি ও ক্রাফট কালেকশন থেকে আপনার পছন্দের পণ্য বেছে নিন।", locale,
                )}
                action={
                  <Button asChild size="sm">
                    <a href={`${storeUrl}/products`}>
                      {pickLang("Shop Now", "দোকানে যান", locale)}
                    </a>
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-[#E7E0D6] hover:bg-transparent">
                    <TableHead>{pickLang("Order", "অর্ডার নং", locale)}</TableHead>
                    <TableHead>{pickLang("Date", "তারিখ", locale)}</TableHead>
                    <TableHead>{pickLang("Status", "অবস্থা", locale)}</TableHead>
                    <TableHead>{pickLang("Payment", "পেমেন্ট", locale)}</TableHead>
                    <TableHead className="text-right">
                      {pickLang("Total", "মোট", locale)}
                    </TableHead>
                    <TableHead className="text-right" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id} className="border-[#E7E0D6]">
                      <TableCell className="font-mono text-xs font-medium text-[#1F1A17]">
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
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/orders/${encodeURIComponent(order.order_number)}`}>
                            {pickLang("Details", "বিস্তারিত", locale)}
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
