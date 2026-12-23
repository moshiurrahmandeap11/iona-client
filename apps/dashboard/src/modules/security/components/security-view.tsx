"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type SessionResponse, getErrorMessage } from "@iona/api-client";
import { buildLoginUrl, useSession } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  EmptyState,
  Input,
  Label,
  Skeleton,
  toast,
} from "@iona/ui";
import { formatDateTime, pickLang } from "@iona/utils";
import {
  KeyRound,
  Laptop,
  LogOut,
  Monitor,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useChangePassword,
  useLogoutAllDevices,
  useMySessions,
  useRevokeSession,
} from "../hooks/use-security";
import {
  type ChangePasswordFormValues,
  changePasswordSchema,
} from "../schemas";

function describeDevice(userAgent?: string | null): {
  label: string;
  isMobile: boolean;
} {
  if (!userAgent) return { label: "Unknown device", isMobile: false };
  const isMobile = /android|iphone|ipad|ipod|mobile/i.test(userAgent);
  let browser = "Browser";
  if (/edg/i.test(userAgent)) browser = "Edge";
  else if (/chrome|crios/i.test(userAgent)) browser = "Chrome";
  else if (/firefox|fxios/i.test(userAgent)) browser = "Firefox";
  else if (/safari/i.test(userAgent)) browser = "Safari";

  let os = "";
  if (/windows/i.test(userAgent)) os = "Windows";
  else if (/android/i.test(userAgent)) os = "Android";
  else if (/iphone|ipad|ios/i.test(userAgent)) os = "iOS";
  else if (/mac os/i.test(userAgent)) os = "macOS";
  else if (/linux/i.test(userAgent)) os = "Linux";

  return { label: os ? `${browser} on ${os}` : browser, isMobile };
}

export function SecurityView() {
  const { user, locale, logout } = useSession();
  const sessionsQuery = useMySessions();
  const changePasswordMutation = useChangePassword();
  const revokeMutation = useRevokeSession();
  const logoutAllMutation = useLogoutAllDevices();

  const [revokeTarget, setRevokeTarget] = useState<SessionResponse | null>(null);
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmitPassword = async (values: ChangePasswordFormValues) => {
    try {
      await changePasswordMutation.mutateAsync({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      toast.success(
        pickLang(
          "Password updated successfully", "পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে", locale,
        ),
      );
      form.reset();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleRevokeConfirm = async () => {
    if (!revokeTarget) return;
    try {
      await revokeMutation.mutateAsync(revokeTarget.id);
      toast.success(
        pickLang("Session revoked", "ডিভাইসের সেশন বন্ধ করা হয়েছে", locale),
      );
      setRevokeTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleLogoutAllConfirm = async () => {
    try {
      await logoutAllMutation.mutateAsync();
      toast.success(
        pickLang(
          "Logged out from all devices", "সকল ডিভাইস থেকে লগআউট করা হয়েছে", locale,
        ),
      );
      setLogoutAllOpen(false);
      await logout().catch(() => {});
      if (typeof window !== "undefined") {
        window.location.href = buildLoginUrl();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const sessions = sessionsQuery.data ?? [];
  const hasPassword = user?.has_password !== false;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
          {pickLang("Security", "নিরাপত্তা", locale)}
        </h2>
        <p className="text-sm text-[#6F655E]">
          {pickLang(
            "Manage your password and active signed-in devices.", "আপনার পাসওয়ার্ড এবং সক্রিয় ডিভাইসগুলো পরিচালনা করুন।", locale,
          )}
        </p>
      </div>

      {/* Change password */}
      <Card className="border-[#E7E0D6] bg-white">
        <CardHeader className="border-b border-[#E7E0D6] pb-4">
          <CardTitle className="flex items-center gap-2 font-serif text-lg font-medium text-[#1F1A17]">
            <KeyRound size={18} className="text-[#5B2333]" />
            {pickLang("Change Password", "পাসওয়ার্ড পরিবর্তন", locale)}
          </CardTitle>
          <CardDescription>
            {hasPassword
              ? pickLang(
                  "Use a strong password with at least 8 characters.", "নিরাপত্তার জন্য কমপক্ষে ৮ অক্ষরের শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।", locale,
                )
              : pickLang(
                  "Your account currently signs in with Google. Use Forgot Password on the login page if you want to set a password.", "আপনার অ্যাকাউন্টটি গুগল দিয়ে লগইন করা হয়। পাসওয়ার্ড সেট করতে চাইলে লগইন পেজের ফরগট পাসওয়ার্ড ব্যবহার করুন।", locale,
                )}
          </CardDescription>
        </CardHeader>
        {hasPassword ? (
          <CardContent className="p-6">
            <form
              onSubmit={form.handleSubmit(onSubmitPassword)}
              className="max-w-md space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="current-password">
                  {pickLang("Current Password", "বর্তমান পাসওয়ার্ড", locale)}
                </Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  {...form.register("current_password")}
                />
                {form.formState.errors.current_password ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.current_password.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-password">
                  {pickLang("New Password", "নতুন পাসওয়ার্ড", locale)}
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  {...form.register("new_password")}
                />
                {form.formState.errors.new_password ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.new_password.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-password">
                  {pickLang("Confirm New Password", "নতুন পাসওয়ার্ড নিশ্চিত করুন", locale)}
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  {...form.register("confirm_password")}
                />
                {form.formState.errors.confirm_password ? (
                  <p className="text-xs text-[#9F2A34]">
                    {form.formState.errors.confirm_password.message}
                  </p>
                ) : null}
              </div>

              <Button type="submit" disabled={changePasswordMutation.isPending}>
                {changePasswordMutation.isPending
                  ? pickLang("Updating…", "আপডেট হচ্ছে…", locale)
                  : pickLang("Update Password", "পাসওয়ার্ড আপডেট করুন", locale)}
              </Button>
            </form>
          </CardContent>
        ) : null}
      </Card>

      {/* Active sessions */}
      <Card className="border-[#E7E0D6] bg-white">
        <CardHeader className="flex flex-col gap-3 space-y-0 border-b border-[#E7E0D6] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 font-serif text-lg font-medium text-[#1F1A17]">
              <Laptop size={18} className="text-[#5B2333]" />
              {pickLang("Active Devices & Sessions", "সক্রিয় ডিভাইস ও সেশন", locale)}
            </CardTitle>
            <CardDescription className="mt-1">
              {pickLang(
                "Revoke any session you do not recognize.", "অপরিচিত কোনো ডিভাইস দেখলে সাথে সাথে লগআউট করে দিন।", locale,
              )}
            </CardDescription>
          </div>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setLogoutAllOpen(true)}
          >
            <LogOut size={14} />
            {pickLang("Logout all devices", "সব ডিভাইস থেকে লগআউট", locale)}
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          {sessionsQuery.isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 2 }).map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : sessionsQuery.isError ? (
            <div className="p-6">
              <EmptyState
                title={pickLang("Could not load sessions", "সেশন লোড করা যায়নি", locale)}
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => sessionsQuery.refetch()}
                  >
                    {pickLang("Retry", "আবার চেষ্টা করুন", locale)}
                  </Button>
                }
              />
            </div>
          ) : sessions.length === 0 ? (
            <p className="p-6 text-sm text-[#6F655E]">
              {pickLang("No active sessions found.", "কোনো সক্রিয় সেশন নেই।", locale)}
            </p>
          ) : (
            <div className="divide-y divide-[#E7E0D6]">
              {sessions.map((session) => {
                const { label, isMobile } = describeDevice(session.user_agent);
                return (
                  <div
                    key={session.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#5B2333]">
                        {isMobile ? <Smartphone size={18} /> : <Monitor size={18} />}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-[#1F1A17]">{label}</p>
                          {session.is_current ? (
                            <Badge variant="success">
                              {pickLang("This device", "এই ডিভাইস", locale)}
                            </Badge>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[#6F655E]">
                          {session.ip_address ? (
                            <span className="font-mono">IP: {session.ip_address}</span>
                          ) : null}
                          <span>
                            {pickLang("Last active: ", "সর্বশেষ সক্রিয়: ", locale)}
                            {formatDateTime(
                              session.last_used_at || session.created_at,
                              locale,
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {!session.is_current ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setRevokeTarget(session)}
                        className="text-[#9F2A34] hover:bg-[#FCEBEC]"
                      >
                        <Trash2 size={14} />
                        {pickLang("Revoke", "সেশন বন্ধ", locale)}
                      </Button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onOpenChange={(open) => {
          if (!open) setRevokeTarget(null);
        }}
        title={pickLang("Revoke this session?", "এই ডিভাইসের সেশন বন্ধ করবেন?", locale)}
        description={pickLang(
          "That device will need to sign in again.", "ওই ডিভাইস থেকে পুনরায় লগইন করতে হবে।", locale,
        )}
        confirmLabel={pickLang("Revoke", "বন্ধ করুন", locale)}
        cancelLabel={pickLang("Cancel", "বাতিল", locale)}
        destructive
        isLoading={revokeMutation.isPending}
        onConfirm={handleRevokeConfirm}
      />

      <ConfirmDialog
        open={logoutAllOpen}
        onOpenChange={setLogoutAllOpen}
        title={pickLang(
          "Sign out from all devices?", "সব ডিভাইস থেকে লগআউট করবেন?", locale,
        )}
        description={pickLang(
          "This will end every active session, including this browser.", "এই ব্রাউজারসহ সকল ডিভাইসের সক্রিয় সেশন বন্ধ হয়ে যাবে।", locale,
        )}
        confirmLabel={pickLang("Logout All", "সবাইকে লগআউট করুন", locale)}
        cancelLabel={pickLang("Cancel", "বাতিল", locale)}
        destructive
        isLoading={logoutAllMutation.isPending}
        onConfirm={handleLogoutAllConfirm}
      />
    </div>
  );
}
