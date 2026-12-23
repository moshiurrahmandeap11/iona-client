"use client";

import {
  type UserStatus,
  adminAssignUserRoles,
  adminGetUser,
  adminListRoles,
  adminListUsers,
  adminUpdateUserStatus,
  getErrorMessage,
} from "@iona/api-client";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const USERS_KEYS = {
  all: ["admin", "users"] as const,
  list: (params: { search?: string; status?: string; role?: string; page: number }) =>
    [...USERS_KEYS.all, "list", params] as const,
  detail: (id: string) => [...USERS_KEYS.all, "detail", id] as const,
  roles: ["admin", "roles"] as const,
};

export function useUsersList(params: {
  search?: string;
  status?: string;
  role?: string;
  page: number;
}) {
  return useQuery({
    queryKey: USERS_KEYS.list(params),
    queryFn: async () => {
      const res = await adminListUsers({
        query: {
          search: params.search || undefined,
          status: params.status || undefined,
          role: params.role || undefined,
          page: params.page,
          page_size: 20,
        },
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useUserDetail(userId: string) {
  return useQuery({
    queryKey: USERS_KEYS.detail(userId),
    queryFn: async () => {
      const res = await adminGetUser({
        path: { user_id: userId },
        throwOnError: true,
      });
      return res.data;
    },
    enabled: Boolean(userId),
  });
}

export function useAllRoles() {
  return useQuery({
    queryKey: USERS_KEYS.roles,
    queryFn: async () => {
      const res = await adminListRoles({ throwOnError: true });
      return res.data;
    },
  });
}

export function useUpdateUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, status }: { userId: string; status: UserStatus }) => {
      const res = await adminUpdateUserStatus({
        path: { user_id: userId },
        body: { status },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: USERS_KEYS.all });
      toast.success("ব্যবহারকারীর স্ট্যাটাস আপডেট হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "স্ট্যাটাস আপডেট করা যায়নি"));
    },
  });
}

export function useAssignUserRoles(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (roles: string[]) => {
      const res = await adminAssignUserRoles({
        path: { user_id: userId },
        body: { roles },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: USERS_KEYS.all });
      qc.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success("রোল অ্যাসাইনমেন্ট সংরক্ষণ হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "রোল আপডেট করা যায়নি"));
    },
  });
}
