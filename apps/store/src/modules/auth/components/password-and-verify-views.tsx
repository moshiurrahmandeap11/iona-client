"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { authForgotPassword, authResetPassword, authVerifyEmail, authResendVerification, getErrorMessage } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  toast,
} from "@iona/ui";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../schemas";

export function ForgotPasswordView() {
  const { locale } = useLocale();
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await authForgotPassword({ body: { email: values.email }, throwOnError: true });
      setSubmitted(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  });

  return (
    <Card className="w-full max-w-md border-[#E7E0D6]">
      <CardHeader className="text-center">
        <CardTitle className="font-serif text-2xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "পাসওয়ার্ড রিসেট" : "Forgot Password"}
        </CardTitle>
        <CardDescription>
          {locale === "bn"
            ? "আপনার ইমেইল দিন, আমরা রিসেট লিংক পাঠিয়ে দেবো।"
            : "Enter your email and we will send you a reset link."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {submitted ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#EAF5EF] text-[#216E4E]">
              <CheckCircle2 className="size-6" />
            </div>
            <p className="text-sm text-[#4A413B]">
              {locale === "bn"
                ? "যদি এই ইমেইলে কোনো অ্যাকাউন্ট থাকে, তবে রিসেট নির্দেশনা পাঠানো হয়েছে।"
                : "If an account exists for that email, a reset link has been sent."}
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link href="/login">{locale === "bn" ? "লগইনে ফিরুন" : "Back to Sign In"}</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fp-email">{locale === "bn" ? "ইমেইল" : "Email"}</Label>
              <Input id="fp-email" type="email" placeholder="you@example.com" {...form.register("email")} />
              {form.formState.errors.email ? (
                <p className="text-xs text-[#9F2A34]">{form.formState.errors.email.message}</p>
              ) : null}
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {locale === "bn" ? "রিসেট লিংক পাঠান" : "Send Reset Link"}
            </Button>
            <p className="text-center text-xs">
              <Link href="/login" className="text-[#5B2333] hover:underline">
                {locale === "bn" ? "লগইনে ফিরে যান" : "Back to Sign In"}
              </Link>
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export function ResetPasswordView() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [done, setDone] = useState(false);

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { new_password: "", confirm_password: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    if (!token) {
      toast.error(locale === "bn" ? "রিসেট টোকেন পাওয়া যায়নি।" : "Missing reset token.");
      return;
    }
    try {
      await authResetPassword({
        body: { token, new_password: values.new_password },
        throwOnError: true,
      });
      setDone(true);
      toast.success(locale === "bn" ? "পাসওয়ার্ড পরিবর্তন সফল হয়েছে!" : "Password updated!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  });

  return (
    <Card className="w-full max-w-md border-[#E7E0D6]">
      <CardHeader className="text-center">
        <CardTitle className="font-serif text-2xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "নতুন পাসওয়ার্ড সেট করুন" : "Reset Password"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {done ? (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto size-10 text-[#216E4E]" />
            <p className="text-sm text-[#4A413B]">
              {locale === "bn"
                ? "আপনার পাসওয়ার্ড সফলভাবে আপডেট হয়েছে। এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।"
                : "Your password has been updated. You can now sign in."}
            </p>
            <Button asChild className="w-full">
              <Link href="/login">{locale === "bn" ? "লগইন করুন" : "Sign In"}</Link>
            </Button>
          </div>
        ) : !token ? (
          <div className="space-y-4 text-center text-sm text-[#9F2A34]">
            <p>{locale === "bn" ? "অবৈধ বা মেয়াদোত্তীর্ণ রিসেট লিংক।" : "Invalid or missing reset link."}</p>
            <Button asChild variant="outline" className="w-full">
              <Link href="/forgot-password">
                {locale === "bn" ? "নতুন লিংক অনুরোধ করুন" : "Request a new link"}
              </Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rp-new">{locale === "bn" ? "নতুন পাসওয়ার্ড" : "New Password"}</Label>
              <Input id="rp-new" type="password" {...form.register("new_password")} />
              {form.formState.errors.new_password ? (
                <p className="text-xs text-[#9F2A34]">{form.formState.errors.new_password.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rp-confirm">
                {locale === "bn" ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm Password"}
              </Label>
              <Input id="rp-confirm" type="password" {...form.register("confirm_password")} />
              {form.formState.errors.confirm_password ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.confirm_password.message}
                </p>
              ) : null}
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {locale === "bn" ? "পাসওয়ার্ড পরিবর্তন করুন" : "Update Password"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export function VerifyEmailView() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [state, setState] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error",
  );
  const [message, setMessage] = useState("");
  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    authVerifyEmail({ body: { token }, throwOnError: true })
      .then(() => {
        if (active) setState("success");
      })
      .catch((err) => {
        if (active) {
          setState("error");
          setMessage(getErrorMessage(err));
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleResend = async () => {
    if (!resendEmail.trim()) return;
    setResending(true);
    try {
      await authResendVerification({ body: { email: resendEmail.trim() }, throwOnError: true });
      toast.success(
        locale === "bn"
          ? "ভেরিফিকেশন লিংক পুনরায় পাঠানো হয়েছে।"
          : "Verification email resent.",
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-[#E7E0D6] text-center">
      <CardContent className="space-y-4 p-8">
        {state === "loading" ? (
          <>
            <Loader2 className="mx-auto size-10 animate-spin text-[#5B2333]" />
            <p className="text-sm text-[#4A413B]">
              {locale === "bn" ? "আপনার ইমেইল যাচাই করা হচ্ছে..." : "Verifying your email..."}
            </p>
          </>
        ) : state === "success" ? (
          <>
            <CheckCircle2 className="mx-auto size-12 text-[#216E4E]" />
            <h1 className="font-serif text-2xl font-semibold text-[#1F1A17]">
              {locale === "bn" ? "ইমেইল যাচাই সম্পন্ন!" : "Email Verified!"}
            </h1>
            <p className="text-sm text-[#6F655E]">
              {locale === "bn"
                ? "আপনার অ্যাকাউন্ট এখন সম্পূর্ণ সক্রিয়।"
                : "Your account is now fully verified and ready to use."}
            </p>
            <Button asChild className="w-full">
              <Link href="/login">{locale === "bn" ? "লগইন করুন" : "Sign In"}</Link>
            </Button>
          </>
        ) : (
          <>
            <XCircle className="mx-auto size-12 text-[#9F2A34]" />
            <h1 className="font-serif text-xl font-semibold text-[#1F1A17]">
              {locale === "bn" ? "ভেরিফিকেশন ব্যর্থ হয়েছে" : "Verification Failed"}
            </h1>
            <p className="text-xs text-[#6F655E]">
              {message ||
                (locale === "bn"
                  ? "লিংকটি অবৈধ বা মেয়াদোত্তীর্ণ হতে পারে।"
                  : "This link may be invalid or expired.")}
            </p>
            <div className="space-y-2 pt-2 text-left">
              <Label htmlFor="resend-email" className="text-xs">
                {locale === "bn" ? "নতুন ভেরিফিকেশন লিংক পান" : "Resend verification email"}
              </Label>
              <div className="flex gap-2">
                <Input
                  id="resend-email"
                  type="email"
                  placeholder="you@example.com"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={resending}
                  onClick={() => void handleResend()}
                >
                  {resending ? <Loader2 className="size-4 animate-spin" /> : null}
                  {locale === "bn" ? "পাঠান" : "Send"}
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
