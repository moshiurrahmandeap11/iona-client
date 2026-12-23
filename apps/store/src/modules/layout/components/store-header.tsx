"use client";

import { getAppUrls, useLocale, useSession } from "@iona/auth";
import { BrandLogo, Button, Input, LanguageToggle } from "@iona/ui";
import { cn, formatCount, pickLang } from "@iona/utils";
import { Heart, LogOut, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useCategoriesTree } from "@/lib/categories";
import { useCart, useCartDrawer } from "@/modules/cart";

export function StoreHeader() {
  const { locale, setLocale } = useLocale();
  const { user, isAuthenticated, isStaff, logout } = useSession();
  const { data: categories = [] } = useCategoriesTree();
  const { data: cart } = useCart();
  const { openDrawer } = useCartDrawer();
  const router = useRouter();
  const pathname = usePathname();
  const appUrls = getAppUrls();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const itemCount = cart?.item_count ?? 0;
  const topCategories = categories.slice(0, 4);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/products?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/products");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E0D6] bg-[#FAF8F5]/95 backdrop-blur-md">
      {/* Subtle top announcement strip */}
      <div className="hidden border-b border-[#E7E0D6]/70 bg-[#5B2333] text-[#FAF8F5] sm:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <span>
            {locale === "bn"
              ? "নেত্রকোনা থেকে সারা বাংলাদেশে নিরাপদ হোম ডেলিভারি"
              : "Carefully dispatched nationwide from Netrokona, Bangladesh"}
          </span>
          <div className="flex items-center gap-4">
            <Link href="/track" className="hover:underline">
              {locale === "bn" ? "অর্ডার ট্র্যাক" : "Track Order"}
            </Link>
            <Link href="/support" className="hover:underline">
              {locale === "bn" ? "লাইভ সাপোর্ট" : "Live Support"}
            </Link>
          </div>
        </div>
      </div>

      {/* Main header row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-18 sm:px-6 lg:px-8">
        {/* Left: mobile menu + brand */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={locale === "bn" ? "মেনু" : "Menu"}
            className="inline-flex size-9 items-center justify-center rounded-md border border-[#E7E0D6] bg-white text-[#1F1A17] lg:hidden"
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>

          <Link href="/" className="shrink-0" aria-label="Iona Home">
            <BrandLogo locale={locale} size="default" />
          </Link>
        </div>

        {/* Center: desktop navigation */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          <Link
            href="/products"
            className={cn(
              "text-sm font-medium transition-colors hover:text-[#5B2333]",
              pathname === "/products" ? "text-[#5B2333]" : "text-[#4A413B]",
            )}
          >
            {locale === "bn" ? "সব পণ্য" : "Shop All"}
          </Link>
          {topCategories.map((cat) => {
            const href = `/categories/${cat.slug}`;
            const active = pathname === href;
            return (
              <Link
                key={cat.id}
                href={href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-[#5B2333]",
                  active ? "text-[#5B2333]" : "text-[#4A413B]",
                )}
              >
                {pickLang(cat.name, cat.name_bn, locale)}
              </Link>
            );
          })}
          {topCategories.length === 0 ? (
            <>
              <Link href="/categories/borka" className="text-sm font-medium text-[#4A413B] hover:text-[#5B2333]">
                {locale === "bn" ? "বোরকা" : "Borka"}
              </Link>
              <Link href="/categories/churi" className="text-sm font-medium text-[#4A413B] hover:text-[#5B2333]">
                {locale === "bn" ? "চুড়ি" : "Bangles"}
              </Link>
              <Link href="/categories/craft" className="text-sm font-medium text-[#4A413B] hover:text-[#5B2333]">
                {locale === "bn" ? "ক্রাফট" : "Craft"}
              </Link>
            </>
          ) : null}
          <Link
            href="/track"
            className={cn(
              "text-sm font-medium transition-colors hover:text-[#5B2333]",
              pathname === "/track" ? "text-[#5B2333]" : "text-[#4A413B]",
            )}
          >
            {locale === "bn" ? "ট্র্যাক" : "Track"}
          </Link>
        </nav>

        {/* Right: search, lang toggle, wishlist, account, cart */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <form onSubmit={handleSearch} className="relative hidden xl:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8E847C]" />
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={locale === "bn" ? "বোরকা, চুড়ি খুঁজুন..." : "Search products..."}
              className="h-9 w-56 rounded-full bg-white pl-9 pr-3 text-xs"
            />
          </form>

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={locale === "bn" ? "খুঁজুন" : "Search"}
            className="inline-flex size-9 items-center justify-center rounded-md text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#1F1A17] xl:hidden"
          >
            <Search className="size-4.5" />
          </button>

          <LanguageToggle locale={locale} onChange={setLocale} className="hidden sm:inline-flex" />

          <a
            href={`${appUrls.dashboard}/wishlist`}
            aria-label={locale === "bn" ? "পছন্দের তালিকা" : "Wishlist"}
            className="hidden size-9 items-center justify-center rounded-md text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#5B2333] sm:inline-flex"
          >
            <Heart className="size-4.5" />
          </a>

          {isAuthenticated && user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E7E0D6] bg-white px-2.5 text-xs font-medium text-[#1F1A17] hover:bg-[#F4EFE8]"
              >
                <User className="size-3.5 text-[#5B2333]" />
                <span className="max-w-20 truncate">{user.full_name.split(" ")[0]}</span>
              </button>
              {accountOpen ? (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setAccountOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 z-40 mt-2 w-48 rounded-xl border border-[#E7E0D6] bg-white p-1.5 shadow-[0_8px_24px_rgba(31,26,23,0.08)]">
                    <div className="border-b border-[#E7E0D6] px-2.5 py-2">
                      <p className="truncate text-xs font-semibold text-[#1F1A17]">{user.full_name}</p>
                      <p className="truncate text-[11px] text-[#6F655E]">{user.email}</p>
                    </div>
                    <a
                      href={appUrls.dashboard}
                      className="mt-1 flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#4A413B] hover:bg-[#F4EFE8]"
                    >
                      <User className="size-3.5" />
                      {locale === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}
                    </a>
                    <a
                      href={`${appUrls.dashboard}/orders`}
                      className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#4A413B] hover:bg-[#F4EFE8]"
                    >
                      <ShoppingBag className="size-3.5" />
                      {locale === "bn" ? "আমার অর্ডারসমূহ" : "My Orders"}
                    </a>
                    {isStaff ? (
                      <a
                        href={appUrls.admin}
                        className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-[#5B2333] hover:bg-[#F5ECEF]"
                      >
                        {locale === "bn" ? "অ্যাডমিন প্যানেল" : "Admin Panel"}
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        void logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#9F2A34] hover:bg-[#FBECEE]"
                    >
                      <LogOut className="size-3.5" />
                      {locale === "bn" ? "লগআউট" : "Sign Out"}
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            <Button asChild variant="ghost" size="sm" className="hidden h-9 text-xs sm:inline-flex">
              <Link href="/login">{locale === "bn" ? "লগইন" : "Sign In"}</Link>
            </Button>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label={locale === "bn" ? "কার্ট খুলুন" : "Open cart"}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E7E0D6] bg-white px-2.5 text-[#1F1A17] transition-colors hover:border-[#5B2333] hover:text-[#5B2333]"
          >
            <ShoppingBag className="size-4" />
            <span className="text-xs font-semibold tabular-nums">{formatCount(itemCount, locale)}</span>
          </button>
        </div>
      </div>

      {/* Expandable mobile/tablet search bar */}
      {searchOpen ? (
        <div className="border-t border-[#E7E0D6] bg-white px-4 py-3 xl:hidden">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl gap-2">
            <Input
              autoFocus
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={locale === "bn" ? "বোরকা, চুড়ি বা ক্রাফট খুঁজুন..." : "Search borka, bangles, craft..."}
              className="h-10 flex-1"
            />
            <Button type="submit" size="sm" className="h-10">
              {locale === "bn" ? "খুঁজুন" : "Search"}
            </Button>
          </form>
        </div>
      ) : null}

      {/* Mobile navigation drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-[#E7E0D6] bg-[#FAF8F5] px-4 py-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium text-[#6F655E]">
              {locale === "bn" ? "ভাষা" : "Language"}
            </span>
            <LanguageToggle locale={locale} onChange={setLocale} />
          </div>
          <nav className="grid gap-1">
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#1F1A17] hover:bg-[#EFEAE2]"
            >
              {locale === "bn" ? "সব পণ্য" : "Shop All"}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-[#4A413B] hover:bg-[#EFEAE2]"
              >
                {pickLang(cat.name, cat.name_bn, locale)}
              </Link>
            ))}
            <Link
              href="/track"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm text-[#4A413B] hover:bg-[#EFEAE2]"
            >
              {locale === "bn" ? "অর্ডার ট্র্যাক" : "Track Order"}
            </Link>
            <Link
              href="/support"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm text-[#4A413B] hover:bg-[#EFEAE2]"
            >
              {locale === "bn" ? "লাইভ সাপোর্ট" : "Live Support"}
            </Link>
            <a
              href={`${appUrls.dashboard}/wishlist`}
              className="rounded-lg px-3 py-2.5 text-sm text-[#4A413B] hover:bg-[#EFEAE2]"
            >
              {locale === "bn" ? "পছন্দের তালিকা" : "Wishlist"}
            </a>
            {isAuthenticated ? (
              <a
                href={appUrls.dashboard}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#5B2333] hover:bg-[#F5ECEF]"
              >
                {locale === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}
              </a>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#5B2333] hover:bg-[#F5ECEF]"
              >
                {locale === "bn" ? "লগইন / রেজিস্টার" : "Sign In / Register"}
              </Link>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
