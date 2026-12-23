"use client";

import { adminListAuditLogs } from "@iona/api-client";
import { useQuery } from "@tanstack/react-query";

export interface AuditLogFilters {
  actor_id?: string;
  entity_type?: string;
  action?: string;
  date_from?: string;
  date_to?: string;
  page: number;
}

export function useAuditLogs(filters: AuditLogFilters) {
  return useQuery({
    queryKey: ["admin", "audit-logs", filters],
    queryFn: async () => {
      const res = await adminListAuditLogs({
        query: {
          actor_id: filters.actor_id || undefined,
          entity_type: filters.entity_type || undefined,
          action: filters.action || undefined,
          date_from: filters.date_from || undefined,
          date_to: filters.date_to || undefined,
          page: filters.page,
          page_size: 25,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}
