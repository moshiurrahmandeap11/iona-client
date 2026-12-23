"use client";

import { PageHeader } from "@/modules/shell";
import { Can, useLocale } from "@iona/auth";
import { Button, Card, CardContent, Skeleton } from "@iona/ui";
import { cn, formatCount, formatDate, formatMoney, pickLang } from "@iona/utils";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Clock,
  CreditCard,
  MessageSquareText,
  PackagePlus,
  RefreshCw,
  ShoppingBag,
  Star,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useDashboardSummary } from "../hooks/use-dashboard-summary";

interface KpiCardProps {
  label: string;
  value: string;
  href: string;
  icon: ReactNode;
  tone?: "default" | "plum" | "amber" | "emerald" | "rose" | "brass";
  hint?: string;
}

const TONE_STYLES = {
  default: "bg-[#F4EFE8] text-[#4D443E]",
  plum: "bg-[#5B2333]/10 text-[#5B2333]",
  amber: "bg-[#FDF3E3] text-[#9A6310]",
  emerald: "bg-[#EAF5EF] text-[#216E4E]",
  rose: "bg-[#FBECEF] text-[#9F2A34]",
  brass: "bg-[#F7F1E2] text-[#8B6822]",
} as const;

function KpiCard({ label, value, href, icon, tone = "default", hint }: KpiCardProps) {
  return (
    <Link href={href} className="group block">
      <Card className="h-full transition-[border-color,box-shadow] duration-150 hover:border-[#D6CCB9] hover:shadow-[0_4px_14px_rgba(31,26,23,0.06)]">
        <CardContent className="flex items-start justify-between gap-3 p-5">
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs font-medium text-[#6F655E]">{label}</p>
            <p className="font-serif text-2xl font-semibold tracking-tight text-[#1F1A17] tabular-nums">
              {value}
            </p>
            {hint ? <p className="text-[11px] text-[#8E847C]">{hint}</p> : null}
          </div>
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105",
              TONE_STYLES[tone],
            )}
          >
            {icon}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function DashboardView() {
  const { locale } = useLocale();
  const { data, isLoading, isFetching, refetch } = useDashboardSummary();

  const kpis: KpiCardProps[] = [
    {
      label: pickLang("Today's Orders", "আজকের অর্ডার", locale),
      value: formatCount(data?.today_orders ?? 0, locale),
      href: "/orders",
      icon: <ShoppingBag size={19} strokeWidth={1.7} />,
      tone: "plum",
    },
    {
      label: pickLang("Today's Sales", "আজকের বিক্রি", locale),
      value: formatMoney(data?.today_revenue ?? 0, { locale }),
      href: "/reports",
      icon: <Banknote size={19} strokeWidth={1.7} />,
      tone: "emerald",
    },
    {
      label: pickLang("Pending Orders", "পেন্ডিং অর্ডার", locale),
      value: formatCount(data?.pending_orders ?? 0, locale),
      href: "/orders?status=pending",
      icon: <Clock size={19} strokeWidth={1.7} />,
      tone: (data?.pending_orders ?? 0) > 0 ? "amber" : "default",
    },
    {
      label: pickLang("bKash Verification Pending", "বিকাশ যাচাই বাকি", locale),
      value: formatCount(data?.unverified_bkash_payments ?? 0, locale),
      href: "/payments?tab=pending",
      icon: <CreditCard size={19} strokeWidth={1.7} />,
      tone: (data?.unverified_bkash_payments ?? 0) > 0 ? "rose" : "default",
      hint:
        (data?.unverified_bkash_payments ?? 0) > 0
          ? pickLang("Verify TrxID & call customer", "TrxID মিলিয়ে যাচাই করুন", locale)
          : undefined,
    },
    {
      label: pickLang("Low Stock Variants", "লো-স্টক ভ্যারিয়েন্ট", locale),
      value: formatCount(data?.low_stock_variants ?? 0, locale),
      href: "/inventory",
      icon: <AlertTriangle size={19} strokeWidth={1.7} />,
      tone: (data?.low_stock_variants ?? 0) > 0 ? "amber" : "default",
    },
    {
      label: pickLang("Open Support Threads", "খোলা সাপোর্ট", locale),
      value: formatCount(data?.open_support_threads ?? 0, locale),
      href: "/support",
      icon: <MessageSquareText size={19} strokeWidth={1.7} />,
      tone: (data?.open_support_threads ?? 0) > 0 ? "brass" : "default",
    },
    {
      label: pickLang("Pending Reviews", "পেন্ডিং রিভিউ", locale),
      value: formatCount(data?.pending_reviews ?? 0, locale),
      href: "/reviews",
      icon: <Star size={19} strokeWidth={1.7} />,
      tone: (data?.pending_reviews ?? 0) > 0 ? "brass" : "default",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={pickLang("Dashboard", "ড্যাশবোর্ড", locale)}
        description={
          data?.date_dhaka
            ? pickLang(
                `Operations summary for ${formatDate(data.date_dhaka, locale)} (Dhaka)`,
                `${formatDate(data.date_dhaka, locale)} — নেত্রকোনা অপারেশনসের লাইভ সারসংক্ষেপ`,
                locale,
              )
            : pickLang(
                "Live store operations overview",
                "স্টোরের লাইভ অপারেশনস সারসংক্ষেপ",
                locale,
              )
        }
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              size={14}
              strokeWidth={1.7}
              className={cn(isFetching && "animate-spin")}
            />
            {pickLang("Refresh", "রিফ্রেশ", locale)}
          </Button>
        }
      />

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Can permission="payment:verify">
          <Link href="/payments?tab=pending" className="block">
            <Card className="border-[#E7D8B9] bg-[#FBF7EE] transition-colors hover:border-[#B68D40]">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-[#B68D40]/15 text-[#8B6822]">
                    <CreditCard size={18} strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1F1A17]">
                      {pickLang("Verify bKash Payments", "বিকাশ পেমেন্ট যাচাই", locale)}
                    </p>
                    <p className="text-xs text-[#6F655E]">
                      {formatCount(data?.unverified_bkash_payments ?? 0, locale)}{" "}
                      {pickLang("awaiting review", "টি যাচাইয়ের অপেক্ষায়", locale)}
                    </p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-[#8B6822]" />
              </CardContent>
            </Card>
          </Link>
        </Can>

        <Can permission="order:create">
          <Link href="/orders/new" className="block">
            <Card className="transition-colors hover:border-[#5B2333]/40">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-[#5B2333]/10 text-[#5B2333]">
                    <ShoppingBag size={18} strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1F1A17]">
                      {pickLang("New Manual Order", "নতুন ম্যানুয়াল অর্ডার", locale)}
                    </p>
                    <p className="text-xs text-[#6F655E]">
                      {pickLang("Phone / Facebook / Admin", "ফোন / ফেসবুক / অ্যাডমিন", locale)}
                    </p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-[#6F655E]" />
              </CardContent>
            </Card>
          </Link>
        </Can>

        <Can permission="product:create">
          <Link href="/products/new" className="block">
            <Card className="transition-colors hover:border-[#5B2333]/40">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-[#EAF5EF] text-[#216E4E]">
                    <PackagePlus size={18} strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1F1A17]">
                      {pickLang("Add New Product", "নতুন পণ্য যোগ করুন", locale)}
                    </p>
                    <p className="text-xs text-[#6F655E]">
                      {pickLang("Borka, bangles & craft", "বোরকা, চুড়ি ও ক্রাফট", locale)}
                    </p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-[#6F655E]" />
              </CardContent>
            </Card>
          </Link>
        </Can>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 7 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="space-y-3 p-5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-8 w-32" />
                </CardContent>
              </Card>
            ))
          : kpis.map((kpi) => <KpiCard key={kpi.label} {...kpi} />)}
      </div>
    </div>
  );
}
