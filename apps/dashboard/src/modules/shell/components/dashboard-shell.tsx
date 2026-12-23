"use client";

import { getErrorMessage } from "@iona/api-client";
import { RequireAuth, buildLoginUrl, useSession } from "@iona/auth";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  Skeleton,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { type ReactNode, useState } from "react";
import { SidebarNav } from "./sidebar-nav";
import { Topbar } from "./topbar";

function ShellLoadingSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#FAF8F5]">
      <aside className="hidden w-64 shrink-0 border-r border-[#E7E0D6] bg-white p-5 lg:block">
        <Skeleton className="mb-8 h-8 w-32" />
        <div className="space-y-3">
          {Array.from({ length: 7 }).map((_, idx) => (
            <Skeleton key={idx} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <div className="flex h-16 items-center justify-between border-b border-[#E7E0D6] bg-white px-6">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 lg:p-8">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </main>
      </div>
    </div>
  );
}

function ShellInner({ children }: { children: ReactNode }) {
  const { logout, locale } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success(pickLang("Signed out successfully", "সফলভাবে লগআউট হয়েছে", locale));
      if (typeof window !== "undefined") {
        window.location.href = buildLoginUrl();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-[#1F1A17]">
      {/* Desktop fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-[#E7E0D6] bg-white lg:block">
        <SidebarNav onLogout={handleLogout} isLoggingOut={isLoggingOut} />
      </aside>

      {/* Mobile drawer sidebar */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">
            {pickLang("Navigation menu", "নেভিগেশন মেনু", locale)}
          </SheetTitle>
          <SidebarNav
            onNavigate={() => setMobileMenuOpen(false)}
            onLogout={handleLogout}
            isLoggingOut={isLoggingOut}
          />
        </SheetContent>
      </Sheet>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <Topbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLogout={handleLogout}
          isLoggingOut={isLoggingOut}
        />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth loadingFallback={<ShellLoadingSkeleton />}>
      <ShellInner>{children}</ShellInner>
    </RequireAuth>
  );
}
