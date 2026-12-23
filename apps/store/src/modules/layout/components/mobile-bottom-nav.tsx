"use client";

import { getAppUrls, useLocale, useSession } from "@iona/auth";
import { cn, formatCount } from "@iona/utils";
import { Grid2X2, Home, PackageSearch, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart, useCartDrawer } from "@/modules/cart";

export function MobileBottomNav() {
  const { locale } = useLocale();
  const { isAuthenticated } = useSession();
  const { data: cart } = useCart();
  const { openDrawer } = useCartDrawer();
  const pathname = usePathname();
  const appUrls = getAppUrls();

  const itemCount = cart?.item_count ?? 0;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E7E0D6] bg-white/95 backdrop-blur-md lg:hidden"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px]",
            pathname === "/" ? "font-semibold text-[#5B2333]" : "text-[#6F655E]",
          )}
        >
          <Home className="size-5" />
          <span>{locale === "bn" ? "হোম" : "Home"}</span>
        </Link>

        <Link
          href="/products"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px]",
            pathname.startsWith("/products") || pathname.startsWith("/categories")
              ? "font-semibold text-[#5B2333]"
              : "text-[#6F655E]",
          )}
        >
          <Grid2X2 className="size-5" />
          <span>{locale === "bn" ? "সংগ্রহ" : "Shop"}</span>
        </Link>

        <Link
          href="/track"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px]",
            pathname === "/track" ? "font-semibold text-[#5B2333]" : "text-[#6F655E]",
          )}
        >
          <PackageSearch className="size-5" />
          <span>{locale === "bn" ? "ট্র্যাক" : "Track"}</span>
        </Link>

        <button
          type="button"
          onClick={openDrawer}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] text-[#6F655E]"
        >
          <span className="relative">
            <ShoppingBag className="size-5" />
            {itemCount > 0 ? (
              <span className="absolute -top-1.5 -right-2.5 flex min-w-4 items-center justify-center rounded-full bg-[#5B2333] px-1 text-[10px] font-semibold text-white tabular-nums">
                {formatCount(itemCount, locale)}
              </span>
            ) : null}
          </span>
          <span>{locale === "bn" ? "কার্ট" : "Cart"}</span>
        </button>

        {isAuthenticated ? (
          <a
            href={appUrls.dashboard}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-[#6F655E]"
          >
            <User className="size-5" />
            <span>{locale === "bn" ? "অ্যাকাউন্ট" : "Account"}</span>
          </a>
        ) : (
          <Link
            href="/login"
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-[#6F655E]"
          >
            <User className="size-5" />
            <span>{locale === "bn" ? "লগইন" : "Login"}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
