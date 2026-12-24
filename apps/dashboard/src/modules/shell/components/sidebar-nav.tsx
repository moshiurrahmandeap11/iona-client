"use client";

import { getAppUrls, useSession } from "@iona/auth";
import { BrandLogo, Separator } from "@iona/ui";
import { cn, pickLang } from "@iona/utils";
import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DASHBOARD_NAV_ITEMS, isNavActive } from "../nav-config";

interface SidebarNavProps {
  onNavigate?: () => void;
  onLogout?: () => void;
  isLoggingOut?: boolean;
}

export function SidebarNav({ onNavigate, onLogout, isLoggingOut }: SidebarNavProps) {
  const pathname = usePathname();
  const { locale } = useSession();
  const storeUrl = getAppUrls().store;

  const mainItems = DASHBOARD_NAV_ITEMS.filter((i) => i.section === "main");
  const accountItems = DASHBOARD_NAV_ITEMS.filter((i) => i.section === "account");

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E7E0D6] px-5">
        <a href={storeUrl} onClick={onNavigate} className="focus:outline-none">
          <BrandLogo locale={locale} showSublabel size="sm" />
        </a>
      </div>

      <nav
        aria-label={pickLang("Customer navigation", "গ্রাহক মেনু", locale)}
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <div className="space-y-1">
          {mainItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#F5ECEF] text-[#5B2333]"
                    : "text-[#4E453F] hover:bg-[#FAF8F5] hover:text-[#1F1A17]",
                )}
                aria-current={active ? "page" : undefined}
              >
                {active ? (
                  <span
                    className="absolute inset-y-1.5 left-0 w-0.5 rounded-r bg-[#5B2333]"
                    aria-hidden="true"
                  />
                ) : null}
                <Icon
                  size={18}
                  strokeWidth={active ? 2 : 1.7}
                  className={cn(
                    "shrink-0 transition-colors",
                    active ? "text-[#5B2333]" : "text-[#8E847C] group-hover:text-[#5B2333]",
                  )}
                />
                <span className="truncate">
                  {pickLang(item.labelEn, item.labelBn, locale)}
                </span>
              </Link>
            );
          })}
        </div>

        <Separator className="my-4 bg-[#E7E0D6]" />

        <div className="space-y-1">
          <p className="px-3 pb-1 text-xs font-medium text-[#8E847C]">
            {pickLang("Account", "অ্যাকাউন্ট", locale)}
          </p>
          {accountItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#F5ECEF] text-[#5B2333]"
                    : "text-[#4E453F] hover:bg-[#FAF8F5] hover:text-[#1F1A17]",
                )}
                aria-current={active ? "page" : undefined}
              >
                {active ? (
                  <span
                    className="absolute inset-y-1.5 left-0 w-0.5 rounded-r bg-[#5B2333]"
                    aria-hidden="true"
                  />
                ) : null}
                <Icon
                  size={18}
                  strokeWidth={active ? 2 : 1.7}
                  className={cn(
                    "shrink-0 transition-colors",
                    active ? "text-[#5B2333]" : "text-[#8E847C] group-hover:text-[#5B2333]",
                  )}
                />
                <span className="truncate">
                  {pickLang(item.labelEn, item.labelBn, locale)}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 space-y-1.5 border-t border-[#E7E0D6] p-3">
        <a
          href={storeUrl}
          className="flex items-center justify-between rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#1F1A17] transition-colors hover:border-[#B68D40] hover:bg-white"
        >
          <span>{pickLang("Back to Store", "দোকানে ফিরে যান", locale)}</span>
          <ExternalLink size={14} className="text-[#6F655E]" />
        </a>
        {onLogout ? (
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={onLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#9F2A34] transition-colors hover:bg-[#FCEBEC] disabled:opacity-50"
          >
            <LogOut size={15} />
            <span>
              {isLoggingOut
                ? pickLang("Signing out…", "লগআউট হচ্ছে…", locale)
                : pickLang("Sign out", "লগআউট", locale)}
            </span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
