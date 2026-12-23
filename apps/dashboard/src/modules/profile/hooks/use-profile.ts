"use client";

import {
  authResendVerification,
  deleteMyAccount,
  updateMyProfile,
} from "@iona/api-client";
import { SESSION_QUERY_KEY } from "@iona/auth";
import { normalizeBdPhone } from "@iona/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ProfileFormValues } from "../schemas";

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: ProfileFormValues) => {
      const res = await updateMyProfile({
        body: {
          full_name: values.full_name.trim(),
          phone: values.phone.trim() ? normalizeBdPhone(values.phone) : null,
          avatar_url: values.avatar_url.trim() || null,
        },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(SESSION_QUERY_KEY, updated);
    },
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: async (email: string) => {
      await authResendVerification({
        body: { email },
        throwOnError: true,
      });
    },
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: async () => {
      await deleteMyAccount({ throwOnError: true });
    },
  });
}
