"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { authRegister, getErrorMessage } from "@iona/api-client";
import { useLocale, useSession } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Separator,
  toast,
} from "@iona/ui";
import { normalizeBdPhone } from "@iona/utils";
import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { resolveSafeReturnTo } from "@/lib/auth-redirect";
import { type RegisterFormValues, registerSchema } from "../schemas";
import { GoogleLoginButton } from "./google-login-button";

export function RegisterView() {
  const { locale } = useLocale();
  const { refreshSession } = useSession();
  const searchParams = useSearchParams();
  const returnTo = resolveSafeReturnTo(
    searchParams.get("returnTo") || searchParams.get("next"),
    "/",
  );
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { full_name: "", email: "", phone: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await authRegister({
        body: {
          full_name: values.full_name,
          email: values.email,
          phone: values.phone ? normalizeBdPhone(values.phone) : null,
          password: values.password,
        },
        throwOnError: true,
      });
      await refreshSession().catch(() => null);
      setRegisteredEmail(values.email);
      toast.success(
        locale === "bn"
          ? "অ্যাকাউন্ট তৈরি হয়েছে! ইমেইল ভেরিফাই করুন।"
          : "Account created! Please verify your email.",
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  });

  if (registeredEmail) {
    return (
      <Card key="register-success" className="w-full max-w-md text-center">
        <CardContent className="space-y-4 p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#EAF5EF] text-[#216E4E]">
            <CheckCircle2 className="size-7" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#1F1A17]">
            {locale === "bn" ? "আপনার ইমেইল চেক করুন" : "Check your email"}
          </h1>
          <p className="text-sm text-[#6F655E]">
            {locale === "bn"
              ? `${registeredEmail} ঠিকানায় একটি ভেরিফিকেশন লিংক পাঠানো হয়েছে।`
              : `We sent a verification link to ${registeredEmail}.`}
          </p>
          <Button asChild className="w-full">
            <Link href="/login">{locale === "bn" ? "লগইন পেজে যান" : "Go to Sign In"}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      key="register-form"
      className="w-full max-w-md border-[#E7E0D6] shadow-[0_8px_24px_rgba(31,26,23,0.06)]"
    >
      <CardHeader className="text-center">
        <CardTitle className="font-serif text-2xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "নতুন অ্যাকাউন্ট" : "Create Account"}
        </CardTitle>
        <CardDescription>
          {locale === "bn"
            ? "দ্রুত চেকআউট ও অর্ডার হিস্ট্রির জন্য রেজিস্টার করুন"
            : "Join Iona for faster checkout and order tracking"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <GoogleLoginButton redirectTo={returnTo} />

        <div className="relative flex items-center gap-3 text-[11px] text-[#8E847C]">
          <Separator className="flex-1" />
          <span>{locale === "bn" ? "অথবা ইমেইল দিয়ে" : "or with email"}</span>
          <Separator className="flex-1" />
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reg-name">{locale === "bn" ? "পূর্ণ নাম *" : "Full Name *"}</Label>
            <Input
              id="reg-name"
              placeholder={locale === "bn" ? "আপনার নাম" : "Your full name"}
              {...form.register("full_name")}
            />
            {form.formState.errors.full_name ? (
              <p className="text-xs text-[#9F2A34]">{form.formState.errors.full_name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-email">{locale === "bn" ? "ইমেইল *" : "Email *"}</Label>
            <Input
              id="reg-email"
              type="email"
              placeholder="you@example.com"
              {...form.register("email")}
            />
            {form.formState.errors.email ? (
              <p className="text-xs text-[#9F2A34]">{form.formState.errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-phone">
              {locale === "bn" ? "মোবাইল নম্বর (ঐচ্ছিক)" : "Phone (optional)"}
            </Label>
            <Input
              id="reg-phone"
              type="tel"
              placeholder="017XXXXXXXX"
              className="tabular-nums"
              {...form.register("phone")}
            />
            {form.formState.errors.phone ? (
              <p className="text-xs text-[#9F2A34]">{form.formState.errors.phone.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-password">{locale === "bn" ? "পাসওয়ার্ড *" : "Password *"}</Label>
            <Input
              id="reg-password"
              type="password"
              placeholder={locale === "bn" ? "কমপক্ষে ৮ অক্ষর" : "At least 8 characters"}
              {...form.register("password")}
            />
            {form.formState.errors.password ? (
              <p className="text-xs text-[#9F2A34]">{form.formState.errors.password.message}</p>
            ) : null}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {locale === "bn" ? "রেজিস্টার করুন" : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-xs text-[#6F655E]">
          {locale === "bn" ? "আগে থেকেই অ্যাকাউন্ট আছে? " : "Already have an account? "}
          <Link href="/login" className="font-semibold text-[#5B2333] hover:underline">
            {locale === "bn" ? "লগইন করুন" : "Sign in"}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
