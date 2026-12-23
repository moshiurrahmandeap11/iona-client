"use client";

import { Button, Card, CardContent } from "@iona/ui";
import { AlertTriangle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Store route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border-[#E7E0D6] text-center">
        <CardContent className="space-y-4 p-8">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#FBECEE] text-[#9F2A34]">
            <AlertTriangle className="size-6" />
          </div>
          <h1 className="font-serif text-xl font-semibold text-[#1F1A17]">
            পেজটি লোড করতে সমস্যা হয়েছে
          </h1>
          <p className="text-sm text-[#6F655E]">
            অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোম পেজে ফিরে যান।
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={reset}>
              <RefreshCw className="size-4" />
              আবার চেষ্টা করুন
            </Button>
            <Button asChild variant="outline">
              <Link href="/">হোম পেজে যান</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
