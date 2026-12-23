"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { authLogin, getErrorMessage } from "@iona/api-client";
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
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { isExternalUrl, resolveSafeReturnTo } from "@/lib/auth-redirect";
import { type LoginFormValues, loginSchema } from "../schemas";
import { GoogleLoginButton } from "./google-login-button";

export function LoginView() {
  const { locale } = useLocale();
  const { refreshSession } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const returnTo = resolveSafeReturnTo(
    searchParams.get("returnTo") || searchParams.get("next"),
    "/",
  );

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await authLogin({
        body: { email: values.email, password: values.password },
        throwOnError: true,
      });
      await refreshSession();
      toast.success(locale === "bn" ? "সফলভাবে লগইন হয়েছে!" : "Welcome back!");
      if (isExternalUrl(returnTo)) {
        window.location.href = returnTo;
      } else {
        router.push(returnTo);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  });

  return (
    <Card className="w-full max-w-md border-[#E7E0D6] shadow-[0_8px_24px_rgba(31,26,23,0.06)]">
      <CardHeader className="text-center">
        <CardTitle className="font-serif text-2xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "লগইন করুন" : "Sign In"}
        </CardTitle>
        <CardDescription>
          {locale === "bn"
            ? "আপনার আয়না অ্যাকাউন্টে প্রবেশ করুন"
            : "Access your orders, wishlist, and saved addresses"}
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
            <Label htmlFor="login-email">{locale === "bn" ? "ইমেইল" : "Email"}</Label>
            <Input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              {...form.register("email")}
            />
            {form.formState.errors.email ? (
              <p className="text-xs text-[#9F2A34]">{form.formState.errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password">{locale === "bn" ? "পাসওয়ার্ড" : "Password"}</Label>
              <Link href="/forgot-password" className="text-xs text-[#5B2333] hover:underline">
                {locale === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
              </Link>
            </div>
            <Input
              id="login-password"
              type="password"
              placeholder="••••••••"
              {...form.register("password")}
            />
            {form.formState.errors.password ? (
              <p className="text-xs text-[#9F2A34]">{form.formState.errors.password.message}</p>
            ) : null}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {locale === "bn" ? "লগইন" : "Sign In"}
          </Button>
        </form>

        <p className="text-center text-xs text-[#6F655E]">
          {locale === "bn" ? "নতুন গ্রাহক? " : "New to Iona? "}
          <Link
            href={returnTo !== "/" ? `/register?next=${encodeURIComponent(returnTo)}` : "/register"}
            className="font-semibold text-[#5B2333] hover:underline"
          >
            {locale === "bn" ? "নতুন অ্যাকাউন্ট খুলুন" : "Create an account"}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
