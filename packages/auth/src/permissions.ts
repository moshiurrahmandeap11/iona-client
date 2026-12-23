import type { UserProfileResponse } from "@iona/api-client/generated/types";

export type CurrentUser = UserProfileResponse;

export function isStaffUser(user: CurrentUser | null | undefined): boolean {
  if (!user) return false;
  return Boolean(user.is_staff || user.is_super_admin);
}

export function hasPermission(
  user: CurrentUser | null | undefined,
  permission: string,
): boolean {
  if (!user) return false;
  if (user.is_super_admin) return true;
  if (!Array.isArray(user.permissions)) return false;
  return user.permissions.includes(permission) || user.permissions.includes("*");
}

export function hasAnyPermission(
  user: CurrentUser | null | undefined,
  permissions: readonly string[],
): boolean {
  if (!user) return false;
  if (user.is_super_admin) return true;
  if (permissions.length === 0) return true;
  return permissions.some((permission) => hasPermission(user, permission));
}

export function hasAllPermissions(
  user: CurrentUser | null | undefined,
  permissions: readonly string[],
): boolean {
  if (!user) return false;
  if (user.is_super_admin) return true;
  return permissions.every((permission) => hasPermission(user, permission));
}
