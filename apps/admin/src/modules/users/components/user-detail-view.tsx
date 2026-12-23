"use client";

import { PageHeader } from "@/modules/shell";
import { Can, useLocale } from "@iona/auth";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Separator,
  Skeleton,
  StatusBadge,
} from "@iona/ui";
import { formatDateTime, pickLang, toTelHref } from "@iona/utils";
import { ArrowLeft, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  useAllRoles,
  useAssignUserRoles,
  useUpdateUserStatus,
  useUserDetail,
} from "../hooks/use-users";

export function UserDetailView({ userId }: { userId: string }) {
  const { locale } = useLocale();
  const { data: user, isLoading } = useUserDetail(userId);
  const { data: allRoles = [] } = useAllRoles();
  const updateStatus = useUpdateUserStatus();
  const assignRoles = useAssignUserRoles(userId);

  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  useEffect(() => {
    if (user?.roles) {
      setSelectedRoles(user.roles);
    }
  }, [user?.roles]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[#6F655E]">
          {pickLang("User not found.", "ব্যবহারকারী পাওয়া যায়নি।", locale)}
        </p>
        <Link href="/customers">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} />
            {pickLang("Back to Customers", "তালিকায় ফিরুন", locale)}
          </Button>
        </Link>
      </div>
    );
  }

  const toggleRole = (key: string) => {
    setSelectedRoles((prev) =>
      prev.includes(key) ? prev.filter((r) => r !== key) : [...prev, key],
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={user.full_name}
        description={user.email}
        actions={
          <>
            <Link href="/customers">
              <Button variant="secondary" size="sm">
                <ArrowLeft size={15} />
                {pickLang("Back", "তালিকা", locale)}
              </Button>
            </Link>
            <Can permission="user:update">
              <Button
                variant={user.status === "active" ? "destructive" : "default"}
                size="sm"
                disabled={updateStatus.isPending}
                onClick={() =>
                  updateStatus.mutate({
                    userId: user.id,
                    status: user.status === "active" ? "suspended" : "active",
                  })
                }
              >
                {user.status === "active"
                  ? pickLang("Suspend Account", "অ্যাকাউন্ট স্থগিত করুন", locale)
                  : pickLang("Activate Account", "অ্যাকাউন্ট সক্রিয় করুন", locale)}
              </Button>
            </Can>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{pickLang("Profile Summary", "প্রোফাইল তথ্য", locale)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                {user.avatar_url ? (
                  <AvatarImage src={user.avatar_url} alt={user.full_name} />
                ) : null}
                <AvatarFallback className="bg-[#5B2333]/10 font-semibold text-[#5B2333]">
                  {user.full_name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-[#1F1A17]">{user.full_name}</p>
                <StatusBadge status={user.status} domain="user" locale={locale} />
              </div>
            </div>
            <Separator />
            <div className="space-y-1.5 text-xs">
              <p className="text-[#6F655E]">
                {pickLang("Email: ", "ইমেইল: ", locale)}
                <span className="text-[#1F1A17]">{user.email}</span>
              </p>
              {user.phone ? (
                <p className="flex items-center gap-1.5 text-[#6F655E]">
                  <Phone size={12} />
                  <a href={toTelHref(user.phone)} className="text-[#5B2333] hover:underline tabular-nums">
                    {user.phone}
                  </a>
                </p>
              ) : null}
              <p className="text-[#6F655E]">
                {pickLang("Joined: ", "যোগদান: ", locale)}
                <span className="text-[#1F1A17]">{formatDateTime(user.created_at, locale)}</span>
              </p>
              {user.last_login_at ? (
                <p className="text-[#6F655E]">
                  {pickLang("Last login: ", "সর্বশেষ লগইন: ", locale)}
                  <span className="text-[#1F1A17]">
                    {formatDateTime(user.last_login_at, locale)}
                  </span>
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#5B2333]" />
              {pickLang("Role Assignments", "রোল অ্যাসাইনমেন্ট", locale)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {allRoles.map((role) => {
                const checked = selectedRoles.includes(role.key);
                return (
                  <label
                    key={role.id}
                    className={`flex items-start gap-2.5 rounded-lg border p-3 text-sm transition-colors cursor-pointer ${
                      checked
                        ? "border-[#5B2333] bg-[#F9F2F4]"
                        : "border-[#E7E0D6] hover:bg-[#FAF8F5]"
                    }`}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleRole(role.key)}
                      className="mt-0.5"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-[#1F1A17]">{role.name}</span>
                        {role.is_staff ? (
                          <Badge variant="accent" className="text-[10px]">
                            {pickLang("Staff", "স্টাফ", locale)}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="font-mono text-[11px] text-[#6F655E]">{role.key}</p>
                      {role.description ? (
                        <p className="mt-0.5 text-xs text-[#6F655E]">{role.description}</p>
                      ) : null}
                    </div>
                  </label>
                );
              })}
            </div>
            <Can permission="role:assign">
              <div className="flex justify-end">
                <Button
                  size="sm"
                  disabled={assignRoles.isPending}
                  onClick={() => assignRoles.mutate(selectedRoles)}
                >
                  {assignRoles.isPending
                    ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                    : pickLang("Save Roles", "রোল সংরক্ষণ করুন", locale)}
                </Button>
              </div>
            </Can>
          </CardContent>
        </Card>
      </div>

      {/* Saved Addresses */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin size={17} className="text-[#6F655E]" />
            {pickLang("Saved Addresses", "সংরক্ষিত ঠিকানাসমূহ", locale)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(user.addresses ?? []).length === 0 ? (
            <p className="text-sm text-[#6F655E]">
              {pickLang("No saved addresses.", "কোনো সংরক্ষিত ঠিকানা নেই।", locale)}
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {(user.addresses ?? []).map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1F1A17]">
                      {addr.recipient_name}
                    </span>
                    {addr.is_default ? (
                      <Badge variant="success" className="text-[10px]">
                        {pickLang("Default", "ডিফল্ট", locale)}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-[#6F655E] tabular-nums">{addr.phone}</p>
                  <p className="text-[#4D443E]">
                    {addr.address_line}, {addr.area}, {addr.district}, {addr.division}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
