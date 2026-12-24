"use client";

import type { ReactNode } from "react";
import { hasAllPermissions, hasAnyPermission, hasPermission } from "./permissions";
import { useSession } from "./session-provider";
import { buildLoginUrl } from "./urls";

export interface CanProps {
  permission?: string;
  anyOf?: readonly string[];
  allOf?: readonly string[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function Can({ permission, anyOf, allOf, fallback = null, children }: CanProps) {
  const { user } = useSession();

  let allowed = true;
  if (permission) {
    allowed = allowed && hasPermission(user, permission);
  }
  if (anyOf && anyOf.length > 0) {
    allowed = allowed && hasAnyPermission(user, anyOf);
  }
  if (allOf && allOf.length > 0) {
    allowed = allowed && hasAllPermissions(user, allOf);
  }

  return allowed ? <>{children}</> : <>{fallback}</>;
}

export interface GuardProps {
  children: ReactNode;
  loadingFallback?: ReactNode;
  fallback?: ReactNode;
  loginUrl?: string;
}

function DefaultLoadingFallback() {
  const { locale } = useSession();
  return (
    <div className="flex min-h-[40vh] items-center justify-center p-6 text-sm text-[#6F655E]">
      {locale === "bn" ? "লোড হচ্ছে…" : "Loading…"}
    </div>
  );
}

function DefaultUnauthenticatedFallback({ loginUrl }: { loginUrl?: string }) {
  const { locale } = useSession();
  const href = loginUrl || buildLoginUrl(typeof window !== "undefined" ? window.location.href : undefined);
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h2 className="font-serif text-xl font-medium text-[#1F1A17]">
        {locale === "bn" ? "সাইন ইন প্রয়োজন" : "Sign in required"}
      </h2>
      <p className="text-sm text-[#6F655E]">
        {locale === "bn"
          ? "এই পেজটি দেখতে আপনার অ্যাকাউন্টে সাইন ইন করুন।"
          : "Please sign in to your account to view this page."}
      </p>
      <a
        href={href}
        className="inline-flex h-10 items-center justify-center rounded-lg bg-[#5B2333] px-5 text-sm font-medium text-white transition-colors hover:bg-[#461A26]"
      >
        {locale === "bn" ? "লগইন করুন" : "Sign In"}
      </a>
    </div>
  );
}

function DefaultForbiddenFallback() {
  const { locale } = useSession();
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-3 p-6 text-center">
      <h2 className="font-serif text-xl font-medium text-[#1F1A17]">
        {locale === "bn" ? "অনুমতি নেই" : "Access denied"}
      </h2>
      <p className="text-sm text-[#6F655E]">
        {locale === "bn"
          ? "এই অংশটি দেখার জন্য আপনার প্রয়োজনীয় পারমিশন নেই।"
          : "You do not have permission to view this section."}
      </p>
    </div>
  );
}

export function RequireAuth({ children, loadingFallback, fallback, loginUrl }: GuardProps) {
  const { isLoading, isAuthenticated } = useSession();

  if (isLoading) return <>{loadingFallback ?? <DefaultLoadingFallback />}</>;
  if (!isAuthenticated) {
    return <>{fallback ?? <DefaultUnauthenticatedFallback loginUrl={loginUrl} />}</>;
  }
  return <>{children}</>;
}

export function RequireStaff({ children, loadingFallback, fallback, loginUrl }: GuardProps) {
  const { isLoading, isAuthenticated, isStaff } = useSession();

  if (isLoading) return <>{loadingFallback ?? <DefaultLoadingFallback />}</>;
  if (!isAuthenticated) {
    return <>{fallback ?? <DefaultUnauthenticatedFallback loginUrl={loginUrl} />}</>;
  }
  if (!isStaff) {
    return <>{fallback ?? <DefaultForbiddenFallback />}</>;
  }
  return <>{children}</>;
}

export interface RequirePermissionProps extends GuardProps {
  permission?: string;
  anyOf?: readonly string[];
  allOf?: readonly string[];
}

export function RequirePermission({
  permission,
  anyOf,
  allOf,
  children,
  loadingFallback,
  fallback,
  loginUrl,
}: RequirePermissionProps) {
  const { user, isLoading, isAuthenticated } = useSession();

  if (isLoading) return <>{loadingFallback ?? <DefaultLoadingFallback />}</>;
  if (!isAuthenticated) {
    return <>{fallback ?? <DefaultUnauthenticatedFallback loginUrl={loginUrl} />}</>;
  }

  let allowed = true;
  if (permission) allowed = allowed && hasPermission(user, permission);
  if (anyOf && anyOf.length > 0) allowed = allowed && hasAnyPermission(user, anyOf);
  if (allOf && allOf.length > 0) allowed = allowed && hasAllPermissions(user, allOf);

  if (!allowed) {
    return <>{fallback ?? <DefaultForbiddenFallback />}</>;
  }

  return <>{children}</>;
}
