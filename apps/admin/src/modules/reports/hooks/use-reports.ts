"use client";

import {
  type SalesGranularity,
  adminReportsCoupons,
  adminReportsCustomers,
  adminReportsDelivery,
  adminReportsOrders,
  adminReportsPayments,
  adminReportsProducts,
  adminReportsSales,
} from "@iona/api-client";
import { useQuery } from "@tanstack/react-query";

export interface ReportDateRange {
  from_date: string;
  to_date: string;
}

export function useSalesReport(range: ReportDateRange, granularity: SalesGranularity) {
  return useQuery({
    queryKey: ["admin", "reports", "sales", range, granularity],
    queryFn: async () => {
      const res = await adminReportsSales({
        query: { ...range, granularity },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useProductsReport(range: ReportDateRange) {
  return useQuery({
    queryKey: ["admin", "reports", "products", range],
    queryFn: async () => {
      const res = await adminReportsProducts({
        query: { ...range, limit: 15 },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useOrdersReport(range: ReportDateRange) {
  return useQuery({
    queryKey: ["admin", "reports", "orders", range],
    queryFn: async () => {
      const res = await adminReportsOrders({ query: range, throwOnError: true });
      return res.data;
    },
  });
}

export function usePaymentsReport(range: ReportDateRange) {
  return useQuery({
    queryKey: ["admin", "reports", "payments", range],
    queryFn: async () => {
      const res = await adminReportsPayments({ query: range, throwOnError: true });
      return res.data;
    },
  });
}

export function useCouponsReport(range: ReportDateRange) {
  return useQuery({
    queryKey: ["admin", "reports", "coupons", range],
    queryFn: async () => {
      const res = await adminReportsCoupons({ query: range, throwOnError: true });
      return res.data;
    },
  });
}

export function useCustomersReport(range: ReportDateRange) {
  return useQuery({
    queryKey: ["admin", "reports", "customers", range],
    queryFn: async () => {
      const res = await adminReportsCustomers({
        query: { ...range, limit: 15 },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useDeliveryReport(range: ReportDateRange) {
  return useQuery({
    queryKey: ["admin", "reports", "delivery", range],
    queryFn: async () => {
      const res = await adminReportsDelivery({ query: range, throwOnError: true });
      return res.data;
    },
  });
}
