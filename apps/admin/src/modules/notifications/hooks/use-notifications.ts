"use client";

import {
  type NotificationRead,
  adminListNotifications,
  adminMarkAllNotificationsRead,
  adminMarkNotificationRead,
  adminNotificationsUnreadCount,
  getErrorMessage,
} from "@iona/api-client";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const NOTIFICATIONS_KEYS = {
  all: ["admin", "notifications"] as const,
  unreadCount: () => [...NOTIFICATIONS_KEYS.all, "unread-count"] as const,
  list: (params: { unread_only?: boolean; page?: number; page_size?: number }) =>
    [...NOTIFICATIONS_KEYS.all, "list", params] as const,
};

export function useUnreadNotificationsCount(enabled = true) {
  return useQuery({
    queryKey: NOTIFICATIONS_KEYS.unreadCount(),
    queryFn: async () => {
      const res = await adminNotificationsUnreadCount({ throwOnError: true });
      return res.data.unread_count ?? 0;
    },
    enabled,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}

export function useNotificationsList(params: {
  unread_only?: boolean;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: NOTIFICATIONS_KEYS.list(params),
    queryFn: async () => {
      const res = await adminListNotifications({
        query: {
          unread_only: params.unread_only ?? false,
          page: params.page ?? 1,
          page_size: params.page_size ?? 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (notificationId: string): Promise<NotificationRead> => {
      const res = await adminMarkNotificationRead({
        path: { notification_id: notificationId },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: NOTIFICATIONS_KEYS.all });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "নোটিফিকেশন আপডেট করা যায়নি"));
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await adminMarkAllNotificationsRead({ throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: NOTIFICATIONS_KEYS.all });
      toast.success("সব নোটিফিকেশন পঠিত হিসেবে চিহ্নিত হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "নোটিফিকেশন আপডেট করা যায়নি"));
    },
  });
}
