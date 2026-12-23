"use client";

import { PageHeader } from "@/modules/shell";
import type { PermissionResponse, RoleResponse } from "@iona/api-client";
import { Can, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Skeleton,
  Switch,
  Textarea,
} from "@iona/ui";
import { cn, formatCount, pickLang } from "@iona/utils";
import { Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  useCreateRole,
  useDeleteRole,
  useRbacPermissions,
  useRbacRoles,
  useSetRolePermissions,
} from "../hooks/use-rbac";

export function RbacView() {
  const { locale } = useLocale();
  const { data: roles = [], isLoading: loadingRoles } = useRbacRoles();
  const { data: permissions = [], isLoading: loadingPerms } = useRbacPermissions();

  const createRole = useCreateRole();
  const setRolePermissions = useSetRolePermissions();
  const deleteRole = useDeleteRole();

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [draftPerms, setDraftPerms] = useState<string[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newIsStaff, setNewIsStaff] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<RoleResponse | null>(null);

  useEffect(() => {
    if (!selectedRoleId && roles[0]) {
      setSelectedRoleId(roles[0].id);
    }
  }, [roles, selectedRoleId]);

  const activeRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? null,
    [roles, selectedRoleId],
  );

  useEffect(() => {
    if (activeRole) {
      setDraftPerms(activeRole.permissions ?? []);
    }
  }, [activeRole]);

  const groupedPermissions = useMemo(() => {
    const map = new Map<string, PermissionResponse[]>();
    for (const perm of permissions) {
      const existing = map.get(perm.resource) ?? [];
      existing.push(perm);
      map.set(perm.resource, existing);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [permissions]);

  const togglePerm = (key: string) => {
    setDraftPerms((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const toggleResourceGroup = (perms: PermissionResponse[]) => {
    const keys = perms.map((p) => p.key);
    const allSelected = keys.every((k) => draftPerms.includes(k));
    if (allSelected) {
      setDraftPerms((prev) => prev.filter((k) => !keys.includes(k)));
    } else {
      const merged = new Set([...draftPerms, ...keys]);
      setDraftPerms(Array.from(merged));
    }
  };

  const isDirty = useMemo(() => {
    if (!activeRole) return false;
    const orig = new Set(activeRole.permissions ?? []);
    if (orig.size !== draftPerms.length) return true;
    return draftPerms.some((k) => !orig.has(k));
  }, [activeRole, draftPerms]);

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newName.trim()) return;
    const created = await createRole.mutateAsync({
      key: newKey.trim().toLowerCase().replace(/\s+/g, "_"),
      name: newName.trim(),
      description: newDesc.trim() || null,
      is_staff: newIsStaff,
      permissions: [],
    });
    setSelectedRoleId(created.id);
    setCreateOpen(false);
    setNewKey("");
    setNewName("");
    setNewDesc("");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={pickLang("Roles & Permissions (RBAC)", "রোল ও পারমিশন ম্যাট্রিক্স", locale)}
        description={pickLang(
          "Create custom staff roles and control all 47 fine-grained permissions.",
          "কাস্টম স্টাফ রোল তৈরি করুন এবং ৪৭টি সূক্ষ্ম পারমিশন নিয়ন্ত্রণ করুন।",
          locale,
        )}
        actions={
          <Can permission="role:manage">
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus size={15} />
              {pickLang("New Role", "নতুন রোল", locale)}
            </Button>
          </Can>
        }
      />

      {loadingRoles || loadingPerms ? (
        <div className="grid gap-5 lg:grid-cols-4">
          <Skeleton className="h-80" />
          <Skeleton className="h-80 lg:col-span-3" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-4">
          {/* Role List */}
          <Card className="h-fit">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {pickLang("Roles", "রোলসমূহ", locale)} ({formatCount(roles.length, locale)})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 pt-0">
              {roles.map((role) => {
                const selected = role.id === selectedRoleId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className={cn(
                      "w-full rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer",
                      selected
                        ? "border-[#5B2333] bg-[#F9F2F4]"
                        : "border-transparent hover:bg-[#FAF8F5]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#1F1A17]">
                        {role.name}
                      </span>
                      {role.is_system ? (
                        <Badge variant="default" className="text-[10px]">
                          {pickLang("System", "সিস্টেম", locale)}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#6F655E]">
                      <span className="font-mono">{role.key}</span>
                      <span className="tabular-nums">
                        {formatCount(role.permissions?.length ?? 0, locale)}{" "}
                        {pickLang("perms", "টি", locale)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Interactive Permission Matrix */}
          <Card className="lg:col-span-3">
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b border-[#EFEAE2]">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-[#5B2333]" />
                  {activeRole?.name ?? "—"}
                </CardTitle>
                <p className="mt-1 text-xs text-[#6F655E]">
                  {activeRole?.description ||
                    pickLang(
                      `${formatCount(draftPerms.length, locale)} of ${formatCount(permissions.length, locale)} permissions enabled`,
                      `${formatCount(permissions.length, locale)} টির মধ্যে ${formatCount(draftPerms.length, locale)} টি পারমিশন সক্রিয়`,
                      locale,
                    )}
                </p>
              </div>
              {activeRole ? (
                <Can permission="role:manage">
                  <div className="flex items-center gap-2">
                    {!activeRole.is_system ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(activeRole)}
                      >
                        <Trash2 size={14} className="text-[#9F2A34]" />
                        {pickLang("Delete", "মুছুন", locale)}
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      disabled={!isDirty || setRolePermissions.isPending}
                      onClick={() =>
                        setRolePermissions.mutate({
                          roleId: activeRole.id,
                          permissions: draftPerms,
                        })
                      }
                    >
                      <Save size={14} />
                      {setRolePermissions.isPending
                        ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                        : pickLang("Save Permissions", "পারমিশন সংরক্ষণ", locale)}
                    </Button>
                  </div>
                </Can>
              ) : null}
            </CardHeader>

            <CardContent className="p-5">
              <div className="grid gap-4 md:grid-cols-2">
                {groupedPermissions.map(([resource, perms]) => {
                  const allChecked = perms.every((p) => draftPerms.includes(p.key));
                  return (
                    <div
                      key={resource}
                      className="rounded-xl border border-[#E7E0D6] bg-[#FAF8F5]/60 p-3.5"
                    >
                      <div className="mb-2.5 flex items-center justify-between border-b border-[#EFEAE2] pb-2">
                        <span className="text-xs font-semibold capitalize text-[#1F1A17]">
                          {resource}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleResourceGroup(perms)}
                          className="text-[11px] font-medium text-[#5B2333] hover:underline cursor-pointer"
                        >
                          {allChecked
                            ? pickLang("Clear all", "সব সরান", locale)
                            : pickLang("Select all", "সব নির্বাচন", locale)}
                        </button>
                      </div>
                      <div className="space-y-2">
                        {perms.map((perm) => {
                          const checked = draftPerms.includes(perm.key);
                          return (
                            <label
                              key={perm.id}
                              className="flex items-start gap-2.5 text-xs cursor-pointer"
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={() => togglePerm(perm.key)}
                                className="mt-0.5"
                              />
                              <div className="min-w-0">
                                <span className="font-mono font-medium text-[#1F1A17]">
                                  {perm.key}
                                </span>
                                {perm.description ? (
                                  <p className="text-[11px] text-[#6F655E]">
                                    {perm.description}
                                  </p>
                                ) : null}
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create Role Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleCreateRole} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{pickLang("Create Custom Role", "নতুন কাস্টম রোল", locale)}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="roleKey">{pickLang("Role Key *", "রোল কী *", locale)}</Label>
                <Input
                  id="roleKey"
                  required
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="order_verifier"
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="roleName">{pickLang("Display Name *", "নাম *", locale)}</Label>
                <Input
                  id="roleName"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Order Verifier"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="roleDesc">{pickLang("Description", "বিবরণ", locale)}</Label>
                <Textarea
                  id="roleDesc"
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2.5">
                <Switch checked={newIsStaff} onCheckedChange={setNewIsStaff} />
                <Label>{pickLang("Grant admin panel access (staff)", "অ্যাডমিন প্যানেল অ্যাক্সেস (স্টাফ)", locale)}</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
              <Button type="submit" disabled={createRole.isPending}>
                {pickLang("Create Role", "রোল তৈরি করুন", locale)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Role Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={pickLang("Delete Custom Role?", "রোলটি মুছে ফেলবেন?", locale)}
        description={
          deleteTarget
            ? pickLang(
                `Delete "${deleteTarget.name}" (${deleteTarget.key})?`,
                `"${deleteTarget.name}" (${deleteTarget.key}) স্থায়ীভাবে মুছে ফেলা হবে।`,
                locale,
              )
            : undefined
        }
        destructive
        isLoading={deleteRole.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteRole.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
          setSelectedRoleId(null);
        }}
      />
    </div>
  );
}
