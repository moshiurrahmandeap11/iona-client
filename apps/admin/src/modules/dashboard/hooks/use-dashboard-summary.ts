"use client";

import { adminDashboardSummary } from "@iona/api-client";
import { useQuery } from "@tanstack/react-query";

export const DASHBOARD_QUERY_KEY = ["admin", "dashboard", "summary"] as const;

export function useDashboardSummary() {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: async () => {
      const res = await adminDashboardSummary({ throwOnError: true });
      return res.data;
    },
    refetchInterval: 60_000,
  });
}
