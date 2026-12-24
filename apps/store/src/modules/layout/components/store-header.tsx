"use client";

import { getAppUrls, useLocale, useSession } from "@iona/auth";
import {
  BrandLogo,
  LanguageToggle,
  Sheet,
  SheetBody,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@iona/ui";
import { cn, formatCount, pickLang } from "@iona/utils";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCategoriesTree } from "@/lib/categories";
import { useCart, useCartDrawer } from "@/modules/cart";
import { useWishlistDrawer } from "@/modules/wishlist";

export function StoreHeader({ logoVisible = true }: { logoVisible?: boolean }) {
  const { locale, setLocale } = useLocale();
  const { isAuthenticated } = useSession();
  const { data: categories = [] } = useCategoriesTree();
  const { data: cart } = useCart();
  const { openDrawer } = useCartDrawer();
  const { openDrawer: openWishlistDrawer } = useWishlistDrawer();
  const router = useRouter();
  const pathname = usePathname();
  const appUrls = getAppUrls();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });
  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen]);

  const itemCount = cart?.item_count ?? 0;
  const topCategories = useMemo(() => categories.slice(0, 4), [categories]);

  const navItems = useMemo(() => {
    const categoryItems =
      topCategories.length > 0
        ? topCategories.map((cat) => ({
            key: cat.id,
            href: `/categories/${cat.slug}`,
            label: pickLang(cat.name, cat.name_bn, locale),
          }))
        : [
            { key: "borka", href: "/categories/borka", label: locale === "bn" ? "বোরকা" : "Borka" },
            { key: "churi", href: "/categories/churi", label: locale === "bn" ? "চুড়ি" : "Bangles" },
            { key: "craft", href: "/categories/craft", label: locale === "bn" ? "ক্রাফট" : "Craft" },
          ];

    return [
      { key: "products", href: "/products", label: locale === "bn" ? "সব পণ্য" : "Shop All" },
      ...categoryItems,
      { key: "track", href: "/track", label: locale === "bn" ? "ট্র্যাক" : "Track" },
    ];
  }, [topCategories, locale]);

  const activeHref = useMemo(() => {
    const matched = navItems.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );
    return matched?.href ?? null;
  }, [navItems, pathname]);

  const targetHref = hoveredHref ?? activeHref;

  const updateIndicator = useCallback((href: string | null) => {
    if (!href) {
      setIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const el = itemRefs.current[href];
    const navEl = navRef.current;
    if (!el || !navEl) return;
    setIndicator({
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
    });
  }, []);

  useEffect(() => {
    updateIndicator(targetHref);
  }, [targetHref, navItems, updateIndicator]);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      updateIndicator(targetHref);
    });
    ro.observe(navEl);
    return () => ro.disconnect();
  }, [targetHref, updateIndicator]);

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
      {/* Main header row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-18 sm:px-6 lg:px-8">
        {/* Left: mobile menu + brand */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={locale === "bn" ? "মেনু" : "Menu"}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#1F1A17] lg:hidden"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>

          <Link href="/" className="shrink-0" aria-label="Iona Home">
            <BrandLogo locale={locale} markVisible={logoVisible} isDockTarget />
          </Link>
        </div>

        {/* Center: desktop navigation with fluid sliding underline */}
        <nav
          ref={navRef}
          onMouseLeave={() => setHoveredHref(null)}
          className="relative hidden items-center gap-6 lg:flex"
          aria-label="Primary"
        >
          {navItems.map((item) => {
            const isActive = activeHref === item.href;
            const isHighlighted = targetHref === item.href;
            return (
              <Link
                key={item.key}
                ref={(el) => {
                  itemRefs.current[item.href] = el;
                }}
                href={item.href}
                onMouseEnter={() => setHoveredHref(item.href)}
                onFocus={() => setHoveredHref(item.href)}
                onBlur={() => setHoveredHref(null)}
                className={cn(
                  "relative py-1.5 text-sm font-medium transition-colors duration-200",
                  isHighlighted || isActive
                    ? "text-[#5B2333]"
                    : "text-[#4A413B] hover:text-[#5B2333]",
                )}
              >
                {item.label}
              </Link>
            );
          })}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-[#5B2333]"
            style={{
              width: `${indicator.width}px`,
              transform: `translateX(${indicator.left}px)`,
              opacity: indicator.ready ? 1 : 0,
              transition: indicator.ready
                ? "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), width 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease"
                : "opacity 180ms ease",
              willChange: "transform, width",
            }}
          />
        </nav>

        {/* Right: search icon, lang toggle, wishlist, account, cart */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={locale === "bn" ? "খুঁজুন" : "Search"}
            aria-expanded={searchOpen}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#5B2333]"
          >
            <Search className="size-4.5" />
          </button>

          <LanguageToggle locale={locale} onChange={setLocale} className="hidden sm:inline-flex" />

          <button
            type="button"
            onClick={openWishlistDrawer}
            aria-label={locale === "bn" ? "পছন্দের তালিকা" : "Wishlist"}
            className="hidden size-9 cursor-pointer items-center justify-center rounded-md text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#5B2333] sm:inline-flex"
          >
            <Heart className="size-4.5" />
          </button>

          {isAuthenticated ? (
            <a
              href={appUrls.dashboard}
              aria-label={locale === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}
              className="hidden size-9 items-center justify-center rounded-md text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#5B2333] sm:inline-flex"
            >
              <User className="size-4.5" />
            </a>
          ) : (
            <Link
              href="/login"
              aria-label={locale === "bn" ? "লগইন" : "Sign In"}
              className="hidden size-9 items-center justify-center rounded-md text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#5B2333] sm:inline-flex"
            >
              <User className="size-4.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label={locale === "bn" ? "কার্ট খুলুন" : "Open cart"}
            className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#5B2333]"
          >
            <ShoppingBag className="size-4.5" />
            {itemCount > 0 ? (
              <span className="absolute top-0.5 right-0.5 text-[11px] font-bold leading-none text-[#DC2626] tabular-nums">
                {formatCount(itemCount, locale)}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Shopify-style fluid floating search pill overlay */}
      <div
        aria-hidden={!searchOpen}
        onClick={() => setSearchOpen(false)}
        className={cn(
          "fixed inset-0 z-50 flex flex-col items-center px-4 pt-4 transition-[opacity,visibility] duration-250 ease-out sm:pt-6",
          searchOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
        )}
      >
        <div
          className={cn(
            "absolute inset-0 bg-[#1F1A17]/25 backdrop-blur-[3px] transition-opacity duration-250",
            searchOpen ? "opacity-100" : "opacity-0",
          )}
        />

        <div
          className={cn(
            "relative z-10 w-full max-w-2xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
            searchOpen ? "translate-y-0 scale-100 opacity-100" : "-translate-y-4 scale-[0.96] opacity-0",
          )}
        >
          <form
            onSubmit={handleSearch}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 rounded-full border border-[#E7E0D6] bg-white/95 p-1.5 pl-4 shadow-[0_18px_48px_rgba(31,26,23,0.14)] backdrop-blur-md focus-within:border-[#5B2333]/50"
          >
            <Search className="size-4.5 shrink-0 text-[#5B2333]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "বোরকা, চুড়ি বা কারুশিল্প খুঁজুন..."
                  : "Search borka, glass bangles, craft..."
              }
              className="h-9 min-w-0 flex-1 bg-transparent text-sm text-[#1F1A17] placeholder:text-[#8E847C] focus:outline-none"
            />
            {searchValue ? (
              <button
                type="button"
                onClick={() => {
                  setSearchValue("");
                  searchInputRef.current?.focus();
                }}
                aria-label={locale === "bn" ? "মুছুন" : "Clear"}
                className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#8E847C] transition-colors hover:bg-[#F4EFE8] hover:text-[#1F1A17]"
              >
                <X className="size-4" />
              </button>
            ) : null}
            <button
              type="submit"
              className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#5B2333] px-4 text-xs font-medium text-white transition-colors hover:bg-[#461A26]"
            >
              {locale === "bn" ? "খুঁজুন" : "Search"}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label={locale === "bn" ? "বন্ধ করুন" : "Close search"}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6F655E] transition-colors hover:bg-[#F4EFE8] hover:text-[#1F1A17]"
            >
              <X className="size-4" />
            </button>
          </form>

          {/* Quick search pills */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {(locale === "bn"
              ? ["বোরকা", "কাচের চুড়ি", "নকশী ক্রাফট"]
              : ["Borka", "Glass Bangles", "Nakshi Craft"]
            ).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setSearchValue(term);
                  setSearchOpen(false);
                  router.push(`/products?q=${encodeURIComponent(term)}`);
                }}
                className="cursor-pointer rounded-full border border-[#E7E0D6] bg-white/90 px-3 py-1 text-xs font-medium text-[#4A413B] shadow-xs backdrop-blur-sm transition-colors hover:border-[#5B2333]/40 hover:bg-white hover:text-[#5B2333]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile left-to-right navigation drawer */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-[min(320px,86vw)] p-0 lg:hidden">
          <SheetHeader className="flex h-16 flex-row items-center justify-between border-b border-[#E7E0D6] bg-white px-5 py-0">
            <SheetTitle className="text-left">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <BrandLogo locale={locale} size="sm" />
              </Link>
            </SheetTitle>
          </SheetHeader>

          <SheetBody className="px-4 py-4">
            <div className="mb-4 flex items-center justify-between rounded-xl border border-[#E7E0D6] bg-white px-3 py-2">
              <span className="text-xs font-medium text-[#6F655E]">
                {locale === "bn" ? "ভাষা" : "Language"}
              </span>
              <LanguageToggle locale={locale} onChange={setLocale} />
            </div>

            <nav className="grid gap-1" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const isActive = activeHref === item.href;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm transition-colors",
                      isActive
                        ? "bg-[#F5ECEF] font-medium text-[#5B2333]"
                        : "text-[#4A413B] hover:bg-[#EFEAE2] hover:text-[#1F1A17]",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                href="/support"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm transition-colors",
                  pathname === "/support"
                    ? "bg-[#F5ECEF] font-medium text-[#5B2333]"
                    : "text-[#4A413B] hover:bg-[#EFEAE2] hover:text-[#1F1A17]",
                )}
              >
                {locale === "bn" ? "লাইভ সাপোর্ট" : "Live Support"}
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openWishlistDrawer();
                }}
                className="rounded-lg px-3 py-2.5 text-left text-sm text-[#4A413B] transition-colors hover:bg-[#EFEAE2] hover:text-[#1F1A17]"
              >
                {locale === "bn" ? "পছন্দের তালিকা" : "Wishlist"}
              </button>

              <div className="my-2 h-px bg-[#E7E0D6]" />

              {isAuthenticated ? (
                <a
                  href={appUrls.dashboard}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#5B2333] transition-colors hover:bg-[#F5ECEF]"
                >
                  {locale === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}
                </a>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#5B2333] transition-colors hover:bg-[#F5ECEF]"
                >
                  {locale === "bn" ? "লগইন / রেজিস্টার" : "Sign In / Register"}
                </Link>
              )}
            </nav>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </header>
  );
}
