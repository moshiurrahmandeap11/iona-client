"use client";

import { QueryProvider } from "@iona/api-client";
import { SessionProvider } from "@iona/auth";
import { Toaster } from "@iona/ui";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <SessionProvider defaultLocale="bn">
        {children}
        <Toaster />
      </SessionProvider>
    </QueryProvider>
  );
}
