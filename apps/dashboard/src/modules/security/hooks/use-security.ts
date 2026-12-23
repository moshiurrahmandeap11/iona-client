"use client";

import {
  authLogoutAll,
  changeMyPassword,
  listMySessions,
  revokeMySession,
} from "@iona/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const SESSIONS_KEY = ["me", "sessions"] as const;

export function useMySessions() {
  return useQuery({
    queryKey: SESSIONS_KEY,
    queryFn: async () => {
      const res = await listMySessions({ throwOnError: true });
      return res.data;
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (params: {
      current_password: string;
      new_password: string;
    }) => {
      const res = await changeMyPassword({
        body: params,
        throwOnError: true,
      });
      return res.data;
    },
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      await revokeMySession({
        path: { session_id: sessionId },
        throwOnError: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });
    },
  });
}

export function useLogoutAllDevices() {
  return useMutation({
    mutationFn: async () => {
      const res = await authLogoutAll({ throwOnError: true });
      return res.data;
    },
  });
}
