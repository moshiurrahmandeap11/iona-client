"use client";

import {
  type RoleCreateRequest,
  type RoleUpdateRequest,
  adminCreateRole,
  adminDeleteRole,
  adminListPermissions,
  adminListRoles,
  adminSetRolePermissions,
  adminUpdateRole,
  getErrorMessage,
} from "@iona/api-client";
import { toast } from "@iona/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const RBAC_KEYS = {
  roles: ["admin", "roles"] as const,
  permissions: ["admin", "permissions"] as const,
};

export function useRbacRoles() {
  return useQuery({
    queryKey: RBAC_KEYS.roles,
    queryFn: async () => {
      const res = await adminListRoles({ throwOnError: true });
      return res.data;
    },
  });
}

export function useRbacPermissions() {
  return useQuery({
    queryKey: RBAC_KEYS.permissions,
    queryFn: async () => {
      const res = await adminListPermissions({ throwOnError: true });
      return res.data;
    },
  });
}

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: RoleCreateRequest) => {
      const res = await adminCreateRole({ body, throwOnError: true });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RBAC_KEYS.roles });
      toast.success("নতুন রোল তৈরি হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "রোল তৈরি করা যায়নি"));
    },
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ roleId, body }: { roleId: string; body: RoleUpdateRequest }) => {
      const res = await adminUpdateRole({
        path: { role_id: roleId },
        body,
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RBAC_KEYS.roles });
      toast.success("রোল আপডেট হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "রোল আপডেট করা যায়নি"));
    },
  });
}

export function useSetRolePermissions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      roleId,
      permissions,
    }: {
      roleId: string;
      permissions: string[];
    }) => {
      const res = await adminSetRolePermissions({
        path: { role_id: roleId },
        body: { permissions },
        throwOnError: true,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RBAC_KEYS.roles });
      qc.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success("পারমিশন ম্যাট্রিক্স সংরক্ষণ হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "পারমিশন সংরক্ষণ করা যায়নি"));
    },
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (roleId: string) => {
      await adminDeleteRole({ path: { role_id: roleId }, throwOnError: true });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RBAC_KEYS.roles });
      toast.success("রোল মুছে ফেলা হয়েছে");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "রোল মুছে ফেলা যায়নি"));
    },
  });
}
