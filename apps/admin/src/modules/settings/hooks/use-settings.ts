"use client";

import {
  adminGetSettings,
  adminUpdateSettings,
  getErrorMessage,
} from "@iona/api-client";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const SETTINGS_KEY = ["admin", "settings"] as const;

export function useAdminSettings() {
  return useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: async () => {
      const res = await adminGetSettings({ throwOnError: true });
      return res.data.settings;
    },
  });
}

export function useUpdateAdminSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (settings: Record<string, unknown>) => {
      const res = await adminUpdateSettings({
        body: { settings },
        throwOnError: true,
      });
      return res.data.settings;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SETTINGS_KEY });
      qc.invalidateQueries({ queryKey: ["public", "settings"] });
      toast.success("স্টোর সেটিংস সফলভাবে সংরক্ষণ হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "সেটিংস সংরক্ষণ করা যায়নি"));
    },
  });
}
