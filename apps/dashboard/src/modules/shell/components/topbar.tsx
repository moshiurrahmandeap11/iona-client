"use client";

import { getAppUrls, useSession } from "@iona/auth";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  BrandLogo,
  Button,
  LanguageToggle,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getActiveNavItem } from "../nav-config";

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Topbar({ onOpenMobileMenu, onLogout, isLoggingOut }: TopbarProps) {
  const pathname = usePathname();
  const { user, locale, setLocale } = useSession();
  const activeItem = getActiveNavItem(pathname);
  const storeUrl = getAppUrls().store;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E7E0D6] bg-white/95 px-4 backdrop-blur-sm lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onOpenMobileMenu}
          className="lg:hidden"
          aria-label={pickLang("Open navigation menu", "মেনু খুলুন", locale)}
        >
          <Menu size={20} />
        </Button>

        <a href={storeUrl} className="lg:hidden">
          <BrandLogo locale={locale} size="sm" />
        </a>

        <div className="hidden min-w-0 flex-col lg:flex">
          <h1 className="truncate font-serif text-lg font-medium text-[#1F1A17]">
            {activeItem
              ? pickLang(activeItem.labelEn, activeItem.labelBn, locale)
              : pickLang("Customer Portal", "আমার অ্যাকাউন্ট", locale)}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <a
          href={storeUrl}
          className="hidden items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#1F1A17] transition-colors hover:border-[#B68D40] hover:bg-white sm:inline-flex"
        >
          <span>{pickLang("Store", "দোকান", locale)}</span>
          <ExternalLink size={13} className="text-[#6F655E]" />
        </a>

        <LanguageToggle locale={locale} onChange={setLocale} />

        <Link
          href="/profile"
          className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-[#FAF8F5]"
          title={user?.full_name || user?.email || ""}
        >
          <Avatar className="size-8 border border-[#E7E0D6]">
            {user?.avatar_url ? (
              <AvatarImage src={user.avatar_url} alt={user.full_name} />
            ) : null}
            <AvatarFallback className="bg-[#F5ECEF] text-xs font-medium text-[#5B2333]">
              {getInitials(user?.full_name, user?.email)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-[140px] truncate text-sm font-medium text-[#1F1A17] md:inline">
            {user?.full_name || user?.email}
          </span>
        </Link>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={isLoggingOut}
          onClick={onLogout}
          title={pickLang("Sign out", "লগআউট", locale)}
          aria-label={pickLang("Sign out", "লগআউট", locale)}
          className="text-[#6F655E] hover:bg-[#FCEBEC] hover:text-[#9F2A34]"
        >
          <LogOut size={17} />
        </Button>
      </div>
    </header>
  );
}
