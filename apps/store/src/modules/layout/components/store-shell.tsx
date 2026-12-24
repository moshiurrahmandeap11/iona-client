"use client";

import { useLocale } from "@iona/auth";
import { BrandLogo, LanguageToggle } from "@iona/ui";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useState } from "react";
import { CartDrawer, CartDrawerProvider } from "@/modules/cart";
import { ChatbotWidget } from "@/modules/chatbot";
import { WishlistDrawer, WishlistDrawerProvider } from "@/modules/wishlist";
import { BangleLogoIntro } from "./bangle-logo-intro";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { StoreFooter } from "./store-footer";
import { StoreHeader } from "./store-header";

const AUTH_ROUTES = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
]);

export function StoreShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale } = useLocale();
  const isAuthPage = AUTH_ROUTES.has(pathname);
  const [introDone, setIntroDone] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  return (
    <CartDrawerProvider>
      <WishlistDrawerProvider>
        {isAuthPage ? (
          <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
            <header className="border-b border-[#E7E0D6] bg-white/80 backdrop-blur-sm">
              <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#6F655E] hover:text-[#5B2333]"
                >
                  <ArrowLeft className="size-4" />
                  <span>{locale === "bn" ? "স্টোরে ফিরুন" : "Back to Store"}</span>
                </Link>
                <Link href="/" aria-label="Iona Home">
                  <BrandLogo locale={locale} size="sm" />
                </Link>
                <LanguageToggle locale={locale} onChange={setLocale} />
              </div>
            </header>
            <main className="flex flex-1 items-center justify-center px-4 py-10">{children}</main>
          </div>
        ) : (
          <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
            <BangleLogoIntro onComplete={handleIntroComplete} />
            <StoreHeader logoVisible={introDone} />
            <main className="flex-1">{children}</main>
            <StoreFooter />
            <MobileBottomNav />
            <ChatbotWidget />
          </div>
        )}
        <CartDrawer />
        <WishlistDrawer />
      </WishlistDrawerProvider>
    </CartDrawerProvider>
  );
}
