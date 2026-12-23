"use client";

import { PageHeader } from "@/modules/shell";
import type { SalesGranularity } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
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
} from "@iona/ui";
import { formatCount, formatMoney, pickLang, poishaToTaka } from "@iona/utils";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useCouponsReport,
  useCustomersReport,
  useDeliveryReport,
  useOrdersReport,
  usePaymentsReport,
  useProductsReport,
  useSalesReport,
} from "../hooks/use-reports";

const CHART_COLORS = [
  "#5B2333",
  "#B68D40",
  "#216E4E",
  "#2C5470",
  "#9F2A34",
  "#6F655E",
];

function getDefaultDates() {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 30);
  return {
    from_date: from.toISOString().slice(0, 10),
    to_date: to.toISOString().slice(0, 10),
  };
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs font-medium text-[#6F655E]">{label}</p>
        <p className="mt-1 font-serif text-xl font-semibold text-[#1F1A17] tabular-nums">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

export function ReportsView() {
  const { locale } = useLocale();
  const defaults = useMemo(() => getDefaultDates(), []);
  const [fromDate, setFromDate] = useState(defaults.from_date);
  const [toDate, setToDate] = useState(defaults.to_date);
  const [granularity, setGranularity] = useState<SalesGranularity>("day");
  const [tab, setTab] = useState("sales");

  const range = useMemo(
    () => ({ from_date: fromDate, to_date: toDate }),
    [fromDate, toDate],
  );

  const salesQ = useSalesReport(range, granularity);
  const productsQ = useProductsReport(range);
  const ordersQ = useOrdersReport(range);
  const paymentsQ = usePaymentsReport(range);
  const couponsQ = useCouponsReport(range);
  const customersQ = useCustomersReport(range);
  const deliveryQ = useDeliveryReport(range);

  const salesSeries = useMemo(
    () =>
      (salesQ.data?.series ?? []).map((p) => ({
        period: p.period,
        revenue: poishaToTaka(p.net_revenue ?? 0),
        orders: p.orders_count ?? 0,
        advance: poishaToTaka(p.advance_total ?? 0),
        cod: poishaToTaka(p.cod_total ?? 0),
      })),
    [salesQ.data],
  );

  const topProductsChart = useMemo(
    () =>
      (productsQ.data?.top_products ?? []).slice(0, 8).map((p) => ({
        name: pickLang(p.product_name, p.product_name_bn || p.product_name, locale).slice(0, 18),
        revenue: poishaToTaka(p.revenue ?? 0),
        units: p.units_sold ?? 0,
      })),
    [productsQ.data, locale],
  );

  const ordersStatusChart = useMemo(
    () =>
      (ordersQ.data?.by_status ?? []).map((s) => ({
        name: s.status.replace(/_/g, " "),
        value: s.count ?? 0,
      })),
    [ordersQ.data],
  );

  const ordersSourceChart = useMemo(
    () =>
      (ordersQ.data?.by_source ?? []).map((s) => ({
        name: s.source,
        orders: s.count ?? 0,
        revenue: poishaToTaka(s.revenue ?? 0),
      })),
    [ordersQ.data],
  );

  const deliveryChart = useMemo(
    () =>
      (deliveryQ.data?.zones ?? []).map((z) => ({
        name: pickLang(z.zone_name, z.zone_name_bn || z.zone_name, locale),
        collected: poishaToTaka(z.collected_charge ?? 0),
        actual: poishaToTaka(z.actual_courier_fee ?? 0),
      })),
    [deliveryQ.data, locale],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title={pickLang("Reports & Analytics", "রিপোর্ট ও বিশ্লেষণ", locale)}
        description={pickLang(
          "Sales, products, orders, payments, coupons, customers, and delivery margin analytics.",
          "বিক্রি, পণ্য, অর্ডার, পেমেন্ট, কুপন, গ্রাহক ও ডেলিভারি চার্জের পূর্ণাঙ্গ বিশ্লেষণ।",
          locale,
        )}
      />

      {/* Date Range Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <Label htmlFor="rFrom" className="text-xs">
              {pickLang("From Date", "শুরু তারিখ", locale)}
            </Label>
            <Input
              id="rFrom"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-44"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="rTo" className="text-xs">
              {pickLang("To Date", "শেষ তারিখ", locale)}
            </Label>
            <Input
              id="rTo"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-44"
            />
          </div>
          {tab === "sales" ? (
            <div className="space-y-1">
              <Label className="text-xs">{pickLang("Granularity", "ধরন", locale)}</Label>
              <Select
                value={granularity}
                onValueChange={(v) => setGranularity(v as SalesGranularity)}
              >
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">{pickLang("Daily", "দৈনিক", locale)}</SelectItem>
                  <SelectItem value="week">{pickLang("Weekly", "সাপ্তাহিক", locale)}</SelectItem>
                  <SelectItem value="month">{pickLang("Monthly", "মাসিক", locale)}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : null}
        </div>
      </Card>

      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="sales">{pickLang("Sales", "বিক্রি", locale)}</TabsTrigger>
          <TabsTrigger value="products">{pickLang("Products", "পণ্য", locale)}</TabsTrigger>
          <TabsTrigger value="orders">{pickLang("Orders", "অর্ডার", locale)}</TabsTrigger>
          <TabsTrigger value="payments">{pickLang("Payments", "পেমেন্ট", locale)}</TabsTrigger>
          <TabsTrigger value="coupons">{pickLang("Coupons", "কুপন", locale)}</TabsTrigger>
          <TabsTrigger value="customers">{pickLang("Customers", "গ্রাহক", locale)}</TabsTrigger>
          <TabsTrigger value="delivery">{pickLang("Delivery", "ডেলিভারি", locale)}</TabsTrigger>
        </TabsList>

        {/* 1. Sales */}
        <TabsContent value="sales" className="space-y-4">
          {salesQ.isLoading ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                  label={pickLang("Total Revenue", "মোট বিক্রি", locale)}
                  value={formatMoney(salesQ.data?.total_revenue ?? 0, { locale })}
                />
                <MetricCard
                  label={pickLang("Orders", "মোট অর্ডার", locale)}
                  value={formatCount(salesQ.data?.total_orders ?? 0, locale)}
                />
                <MetricCard
                  label={pickLang("Advance Collected", "অগ্রিম সংগ্রহ", locale)}
                  value={formatMoney(salesQ.data?.total_advance ?? 0, { locale })}
                />
                <MetricCard
                  label={pickLang("COD Total", "মোট COD", locale)}
                  value={formatMoney(salesQ.data?.total_cod ?? 0, { locale })}
                />
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>{pickLang("Revenue Trend (৳)", "বিক্রির ধারা (৳)", locale)}</CardTitle>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                      <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#6F655E" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#6F655E" }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#5B2333"
                        fill="#5B2333"
                        fillOpacity={0.14}
                        strokeWidth={2}
                        name="Revenue (৳)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* 2. Products */}
        <TabsContent value="products" className="space-y-4">
          {productsQ.isLoading ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>{pickLang("Top Products Revenue (৳)", "শীর্ষ পণ্যের বিক্রি (৳)", locale)}</CardTitle>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topProductsChart} layout="vertical" margin={{ left: 24 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#5B2333" radius={[0, 4, 4, 0]} name="Revenue (৳)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle>{pickLang("Sales by Category", "ক্যাটাগরিভিত্তিক বিক্রি", locale)}</CardTitle>
                </CardHeader>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{pickLang("Category", "ক্যাটাগরি", locale)}</TableHead>
                      <TableHead className="text-right">{pickLang("Units", "পিস", locale)}</TableHead>
                      <TableHead className="text-right">{pickLang("Revenue", "বিক্রি", locale)}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(productsQ.data?.categories ?? []).map((cat) => (
                      <TableRow key={cat.category_id}>
                        <TableCell>
                          {pickLang(cat.category_name, cat.category_name_bn || cat.category_name, locale)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCount(cat.units_sold ?? 0, locale)}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {formatMoney(cat.revenue ?? 0, { locale })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* 3. Orders */}
        <TabsContent value="orders" className="space-y-4">
          {ordersQ.isLoading ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                  label={pickLang("Total Orders", "মোট অর্ডার", locale)}
                  value={formatCount(ordersQ.data?.total_orders ?? 0, locale)}
                />
                <MetricCard
                  label={pickLang("Returned", "রিটার্ন", locale)}
                  value={formatCount(ordersQ.data?.returned_count ?? 0, locale)}
                />
                <MetricCard
                  label={pickLang("Cancelled", "বাতিল", locale)}
                  value={formatCount(ordersQ.data?.cancelled_count ?? 0, locale)}
                />
                <MetricCard
                  label={pickLang("Return Rate", "রিটার্ন হার", locale)}
                  value={`${((ordersQ.data?.return_rate ?? 0) * 100).toFixed(1)}%`}
                />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>{pickLang("Orders by Status", "স্ট্যাটাস অনুযায়ী অর্ডার", locale)}</CardTitle>
                  </CardHeader>
                  <CardContent className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={ordersStatusChart}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={95}
                          label
                        >
                          {ordersStatusChart.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>{pickLang("Orders by Source", "উৎস অনুযায়ী অর্ডার", locale)}</CardTitle>
                  </CardHeader>
                  <CardContent className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ordersSourceChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="orders" fill="#B68D40" radius={[4, 4, 0, 0]} name="Orders" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* 4. Payments */}
        <TabsContent value="payments" className="space-y-4">
          {paymentsQ.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                  label={pickLang("Verified Total", "যাচাইকৃত", locale)}
                  value={formatMoney(paymentsQ.data?.verified_total ?? 0, { locale })}
                />
                <MetricCard
                  label={pickLang("Pending Verify", "যাচাই বাকি", locale)}
                  value={formatMoney(paymentsQ.data?.pending_total ?? 0, { locale })}
                />
                <MetricCard
                  label={pickLang("Collected COD", "সংগৃহীত COD", locale)}
                  value={formatMoney(paymentsQ.data?.collected_cod_total ?? 0, { locale })}
                />
                <MetricCard
                  label={pickLang("Rejected", "প্রত্যাখ্যাত", locale)}
                  value={formatMoney(paymentsQ.data?.rejected_total ?? 0, { locale })}
                />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <Card className="overflow-hidden">
                  <CardHeader>
                    <CardTitle>{pickLang("By Method", "পদ্ধতি অনুযায়ী", locale)}</CardTitle>
                  </CardHeader>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{pickLang("Method", "পদ্ধতি", locale)}</TableHead>
                        <TableHead className="text-right">{pickLang("Count", "সংখ্যা", locale)}</TableHead>
                        <TableHead className="text-right">{pickLang("Amount", "পরিমাণ", locale)}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(paymentsQ.data?.by_method ?? []).map((row) => (
                        <TableRow key={row.method}>
                          <TableCell className="font-medium uppercase text-xs">
                            {row.method}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatCount(row.count ?? 0, locale)}
                          </TableCell>
                          <TableCell className="text-right font-medium tabular-nums">
                            {formatMoney(row.amount ?? 0, { locale })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>

                <Card className="overflow-hidden">
                  <CardHeader>
                    <CardTitle>{pickLang("By Status", "স্ট্যাটাস অনুযায়ী", locale)}</CardTitle>
                  </CardHeader>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{pickLang("Status", "স্ট্যাটাস", locale)}</TableHead>
                        <TableHead className="text-right">{pickLang("Count", "সংখ্যা", locale)}</TableHead>
                        <TableHead className="text-right">{pickLang("Amount", "পরিমাণ", locale)}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(paymentsQ.data?.by_status ?? []).map((row) => (
                        <TableRow key={row.status}>
                          <TableCell className="capitalize text-xs">{row.status}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatCount(row.count ?? 0, locale)}
                          </TableCell>
                          <TableCell className="text-right font-medium tabular-nums">
                            {formatMoney(row.amount ?? 0, { locale })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* 5. Coupons */}
        <TabsContent value="coupons" className="space-y-4">
          {couponsQ.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <MetricCard
                  label={pickLang("Total Uses", "মোট ব্যবহার", locale)}
                  value={formatCount(couponsQ.data?.total_uses ?? 0, locale)}
                />
                <MetricCard
                  label={pickLang("Total Discount Applied", "মোট ছাড়", locale)}
                  value={formatMoney(couponsQ.data?.total_discount_applied ?? 0, { locale })}
                />
              </div>
              <Card className="overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{pickLang("Code", "কোড", locale)}</TableHead>
                      <TableHead>{pickLang("Title", "শিরোনাম", locale)}</TableHead>
                      <TableHead className="text-right">{pickLang("Uses", "ব্যবহার", locale)}</TableHead>
                      <TableHead className="text-right">{pickLang("Discount", "ছাড়", locale)}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(couponsQ.data?.coupons ?? []).map((c) => (
                      <TableRow key={c.coupon_id}>
                        <TableCell className="font-mono text-xs font-semibold">
                          {c.code}
                        </TableCell>
                        <TableCell>{c.title}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCount(c.usage_count ?? 0, locale)}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {formatMoney(c.total_discount_applied ?? 0, { locale })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </>
          )}
        </TabsContent>

        {/* 6. Customers */}
        <TabsContent value="customers" className="space-y-4">
          {customersQ.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <MetricCard
                  label={pickLang("New Customers", "নতুন গ্রাহক", locale)}
                  value={formatCount(customersQ.data?.new_customers ?? 0, locale)}
                />
                <MetricCard
                  label={pickLang("Returning Customers", "পুরাতন গ্রাহক", locale)}
                  value={formatCount(customersQ.data?.returning_customers ?? 0, locale)}
                />
              </div>
              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle>{pickLang("Top Customers", "শীর্ষ গ্রাহক", locale)}</CardTitle>
                </CardHeader>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{pickLang("Customer", "গ্রাহক", locale)}</TableHead>
                      <TableHead>{pickLang("Phone", "ফোন", locale)}</TableHead>
                      <TableHead className="text-right">{pickLang("Orders", "অর্ডার", locale)}</TableHead>
                      <TableHead className="text-right">{pickLang("Spent", "মোট খরচ", locale)}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(customersQ.data?.top_customers ?? []).map((cust) => (
                      <TableRow key={cust.customer_phone}>
                        <TableCell className="font-medium">{cust.customer_name}</TableCell>
                        <TableCell className="text-xs text-[#6F655E] tabular-nums">
                          {cust.customer_phone}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCount(cust.orders_count ?? 0, locale)}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {formatMoney(cust.total_spent ?? 0, { locale })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </>
          )}
        </TabsContent>

        {/* 7. Delivery */}
        <TabsContent value="delivery" className="space-y-4">
          {deliveryQ.isLoading ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <MetricCard
                  label={pickLang("Collected Charge", "সংগৃহীত চার্জ", locale)}
                  value={formatMoney(deliveryQ.data?.total_collected_charge ?? 0, { locale })}
                />
                <MetricCard
                  label={pickLang("Actual Courier Fee", "আসল কুরিয়ার ফি", locale)}
                  value={formatMoney(deliveryQ.data?.total_actual_courier_fee ?? 0, { locale })}
                />
                <MetricCard
                  label={pickLang("Net Delta", "পার্থক্য (Delta)", locale)}
                  value={formatMoney(deliveryQ.data?.total_net_delta ?? 0, { locale })}
                />
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>{pickLang("Charge vs Actual Fee by Zone (৳)", "জোনভিত্তিক চার্জ বনাম আসল ফি (৳)", locale)}</CardTitle>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deliveryChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="collected" fill="#216E4E" radius={[4, 4, 0, 0]} name="Collected (৳)" />
                      <Bar dataKey="actual" fill="#9F2A34" radius={[4, 4, 0, 0]} name="Courier Fee (৳)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
