"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@iona/api-client";
import { getAppUrls, useSession } from "@iona/auth";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Label,
  toast,
} from "@iona/ui";
import { formatDate, pickLang } from "@iona/utils";
import { AlertTriangle, CheckCircle2, Mail, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useDeleteAccount,
  useResendVerification,
  useUpdateProfile,
} from "../hooks/use-profile";
import { type ProfileFormValues, profileSchema } from "../schemas";

function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileView() {
  const { user, locale, logout } = useSession();
  const updateMutation = useUpdateProfile();
  const resendMutation = useResendVerification();
  const deleteMutation = useDeleteAccount();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.full_name ?? "",
      phone: user?.phone ?? "",
      avatar_url: user?.avatar_url ?? "",
    },
  });

  useEffect(() => {
    if (!user) return;
    form.reset({
      full_name: user.full_name ?? "",
      phone: user.phone ?? "",
      avatar_url: user.avatar_url ?? "",
    });
  }, [user, form]);

  const avatarPreview = form.watch("avatar_url");
  const isEmailVerified = Boolean(user?.email_verified_at);

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      await updateMutation.mutateAsync(values);
      toast.success(
        pickLang("Profile updated successfully", "প্রোফাইল সফলভাবে আপডেট হয়েছে", locale),
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleResendVerification = async () => {
    if (!user?.email) return;
    try {
      await resendMutation.mutateAsync(user.email);
      toast.success(
        pickLang(
          "Verification email sent. Check your inbox.", "যাচাইয়ের ইমেইল পাঠানো হয়েছে। আপনার ইনবক্স দেখুন।", locale,
        ),
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteMutation.mutateAsync();
      toast.success(
        pickLang(
          "Your account has been deleted.", "আপনার অ্যাকাউন্ট মুছে ফেলা হয়েছে।", locale,
        ),
      );
      setDeleteOpen(false);
      await logout().catch(() => {});
      if (typeof window !== "undefined") {
        window.location.href = getAppUrls().store;
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
          {pickLang("Profile", "প্রোফাইল", locale)}
        </h2>
        <p className="text-sm text-[#6F655E]">
          {pickLang(
            "Update your personal details and contact information.", "আপনার ব্যক্তিগত তথ্য ও যোগাযোগের নম্বর হালনাগাদ করুন।", locale,
          )}
        </p>
      </div>

      {/* Email verification banner */}
      {user && !isEmailVerified ? (
        <Card className="border-[#E8C98A] bg-[#FBF6EB]">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F5E3BC] text-[#8B5E0E]">
                <Mail size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#5E410B]">
                  {pickLang(
                    "Verify your email address", "আপনার ইমেইল যাচাই করুন", locale,
                  )}
                </p>
                <p className="text-xs text-[#785B24]">
                  {pickLang(
                    `${user.email} is not verified yet.`, `${user.email} এখনো যাচাই করা হয়নি।`, locale,
                  )}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={resendMutation.isPending}
              onClick={handleResendVerification}
            >
              {resendMutation.isPending
                ? pickLang("Sending…", "পাঠানো হচ্ছে…", locale)
                : pickLang("Resend verification email", "যাচাই ইমেইল পুনরায় পাঠান", locale)}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {/* Profile form */}
      <Card className="border-[#E7E0D6] bg-white">
        <CardHeader className="border-b border-[#E7E0D6] pb-4">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar className="size-16 border border-[#E7E0D6]">
              {avatarPreview ? (
                <AvatarImage src={avatarPreview} alt={user?.full_name || "Avatar"} />
              ) : null}
              <AvatarFallback className="bg-[#F5ECEF] text-lg font-medium text-[#5B2333]">
                {getInitials(user?.full_name, user?.email)}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="font-serif text-xl font-medium text-[#1F1A17]">
                  {user?.full_name}
                </CardTitle>
                {isEmailVerified ? (
                  <Badge variant="success">
                    <CheckCircle2 size={12} />
                    {pickLang("Verified", "যাচাইকৃত", locale)}
                  </Badge>
                ) : null}
              </div>
              <CardDescription>{user?.email}</CardDescription>
              {user?.created_at ? (
                <p className="text-xs text-[#8E847C]">
                  {pickLang("Member since", "সদস্য হওয়ার তারিখ:", locale)}{" "}
                  {formatDate(user.created_at, locale)}
                </p>
              ) : null}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-xl space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">
                {pickLang("Full Name", "পূর্ণ নাম", locale)}
              </Label>
              <Input id="profile-name" {...form.register("full_name")} />
              {form.formState.errors.full_name ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.full_name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-phone">
                {pickLang("Phone Number", "মোবাইল নম্বর", locale)}
              </Label>
              <Input
                id="profile-phone"
                placeholder="01XXXXXXXXX"
                {...form.register("phone")}
              />
              {form.formState.errors.phone ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.phone.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-avatar">
                {pickLang("Avatar Image URL", "প্রোফাইল ছবির লিংক", locale)}
              </Label>
              <Input
                id="profile-avatar"
                placeholder="https://..."
                {...form.register("avatar_url")}
              />
              {form.formState.errors.avatar_url ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.avatar_url.message}
                </p>
              ) : null}
            </div>

            <Button type="submit" disabled={updateMutation.isPending}>
              <Save size={15} />
              {updateMutation.isPending
                ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                : pickLang("Save Changes", "পরিবর্তন সংরক্ষণ করুন", locale)}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Danger zone: soft delete */}
      <Card className="border-[#E5B8BC] bg-[#FFF8F8]">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#FCEBEC] text-[#9F2A34]">
              <AlertTriangle size={18} />
            </div>
            <div>
              <CardTitle className="font-serif text-lg font-medium text-[#7A1E26]">
                {pickLang("Delete Account", "অ্যাকাউন্ট মুছে ফেলুন", locale)}
              </CardTitle>
              <CardDescription className="mt-1 text-[#6F4C4F]">
                {pickLang(
                  "Deleting your account deactivates your profile and signs you out across all devices. Past order records may be retained as required for accounting.", "অ্যাকাউন্ট মুছে ফেললে আপনার প্রোফাইল নিষ্ক্রিয় হয়ে যাবে এবং সব ডিভাইস থেকে লগআউট হয়ে যাবেন। হিসাবরক্ষণের প্রয়োজনে পুরোনো অর্ডারের রেকর্ড সংরক্ষিত থাকতে পারে।", locale,
                )}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 size={15} />
            {pickLang("Delete My Account", "আমার অ্যাকাউন্ট মুছে ফেলুন", locale)}
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={pickLang(
          "Permanently deactivate your account?", "আপনার অ্যাকাউন্ট নিষ্ক্রিয় করবেন?", locale,
        )}
        description={pickLang(
          "This action cannot be reversed from the dashboard. You will be immediately signed out.", "ড্যাশবোর্ড থেকে এই কাজটি আর ফিরিয়ে নেওয়া যাবে না। আপনি সাথে সাথে লগআউট হয়ে যাবেন।", locale,
        )}
        confirmLabel={pickLang("Yes, Delete Account", "হ্যাঁ, মুছে ফেলুন", locale)}
        cancelLabel={pickLang("Cancel", "বাতিল", locale)}
        destructive
        isLoading={deleteMutation.isPending}
        onConfirm={handleDeleteAccount}
      />
    </div>
  );
}
