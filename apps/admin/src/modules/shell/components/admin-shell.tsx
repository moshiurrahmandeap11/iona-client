"use client";

import { NotificationBell } from "@/modules/notifications";
import {
  RequireStaff,
  getAppUrls,
  hasAnyPermission,
  hasPermission,
  useLocale,
  useSession,
} from "@iona/auth";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  BrandLogo,
  Button,
  LanguageToggle,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  toast,
} from "@iona/ui";
import { cn, pickLang } from "@iona/utils";
import {
  ExternalLink,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useMemo, useState } from "react";
import { ADMIN_NAV_GROUPS, type NavItemConfig } from "../nav-config";

function isActiveRoute(pathname: string, item: NavItemConfig): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const last = parts[parts.length - 1];
  if (!first) return "IA";
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

function SidebarNavContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { user, locale } = useSession();

  const visibleGroups = useMemo(() => {
    return ADMIN_NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.permission && !hasPermission(user, item.permission)) return false;
        if (item.anyOf && item.anyOf.length > 0 && !hasAnyPermission(user, item.anyOf)) {
          return false;
        }
        return true;
      }),
    })).filter((g) => g.items.length > 0);
  }, [user]);

  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
      {visibleGroups.map((group) => (
        <div key={group.id} className="space-y-1">
          {!collapsed ? (
            <div className="px-2.5 pb-1 text-[11px] font-medium text-[#8E847C]">
              {pickLang(group.labelEn, group.labelBn, locale)}
            </div>
          ) : (
            <div className="mx-auto my-1 h-px w-6 bg-[#E7E0D6]" aria-hidden="true" />
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActiveRoute(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? pickLang(item.labelEn, item.labelBn, locale) : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                      collapsed && "justify-center px-2",
                      active
                        ? "bg-[#5B2333] font-medium text-white shadow-[0_1px_2px_rgba(91,35,51,0.2)]"
                        : "text-[#4D443E] hover:bg-[#F4EFE8] hover:text-[#1F1A17]",
                    )}
                  >
                    <Icon
                      size={17}
                      strokeWidth={active ? 1.9 : 1.6}
                      className={cn(
                        "shrink-0",
                        active ? "text-white" : "text-[#6F655E]",
                      )}
                    />
                    {!collapsed ? (
                      <span className="truncate">
                        {pickLang(item.labelEn, item.labelBn, locale)}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function AdminShellInner({ children }: { children: ReactNode }) {
  const { user, logout } = useSession();
  const { locale, setLocale } = useLocale();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const storeUrl = getAppUrls().store;

  const primaryRole = user?.is_super_admin
    ? pickLang("Super Admin", "সুপার অ্যাডমিন", locale)
    : user?.roles?.[0]?.replace(/_/g, " ") || pickLang("Staff", "স্টাফ", locale);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success(pickLang("Signed out", "সাইন আউট সফল হয়েছে", locale));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-[#1F1A17]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "print:hidden sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#E7E0D6] bg-white transition-[width] duration-200 lg:flex",
          collapsed ? "w-[72px]" : "w-[252px]",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-[#EFEAE2] px-4",
            collapsed ? "justify-center px-2" : "justify-between",
          )}
        >
          <a href={storeUrl} className="min-w-0">
            {collapsed ? (
              <span className="inline-flex size-9 items-center justify-center rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] font-serif text-base font-semibold text-[#5B2333]">
                {locale === "bn" ? "আ" : "I"}
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <BrandLogo locale={locale} size="sm" />
                <Badge variant="accent" className="text-[10px]">
                  {pickLang("Admin", "অ্যাডমিন", locale)}
                </Badge>
              </span>
            )}
          </a>
        </div>

        <SidebarNavContent collapsed={collapsed} />

        {!collapsed && user ? (
          <div className="border-t border-[#EFEAE2] p-3">
            <div className="flex items-center gap-2.5 rounded-lg bg-[#FAF8F5] px-2.5 py-2">
              <Avatar className="size-8 shrink-0">
                {user.avatar_url ? (
                  <AvatarImage src={user.avatar_url} alt={user.full_name} />
                ) : null}
                <AvatarFallback className="bg-[#5B2333]/10 text-xs font-semibold text-[#5B2333]">
                  {getInitials(user.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#1F1A17]">
                  {user.full_name}
                </p>
                <p className="truncate text-[11px] capitalize text-[#6F655E]">
                  {primaryRole}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </aside>

      {/* Mobile Navigation Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="flex w-[272px] flex-col bg-white p-0">
          <SheetHeader className="flex h-16 flex-row items-center justify-between border-b border-[#EFEAE2] px-4 py-0">
            <SheetTitle className="flex items-center gap-2 text-left">
              <a
                href={storeUrl}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2"
              >
                <BrandLogo locale={locale} size="sm" />
                <Badge variant="accent" className="text-[10px]">
                  {pickLang("Admin", "অ্যাডমিন", locale)}
                </Badge>
              </a>
            </SheetTitle>
          </SheetHeader>
          <SidebarNavContent
            collapsed={false}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="print:hidden sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E7E0D6] bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/85 lg:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label={pickLang("Open navigation", "মেনু খুলুন", locale)}
            >
              <Menu size={19} strokeWidth={1.6} />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="hidden lg:inline-flex"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={
                collapsed
                  ? pickLang("Expand sidebar", "সাইডবার বড় করুন", locale)
                  : pickLang("Collapse sidebar", "সাইডবার ছোট করুন", locale)
              }
            >
              {collapsed ? (
                <PanelLeftOpen size={18} strokeWidth={1.6} />
              ) : (
                <PanelLeftClose size={18} strokeWidth={1.6} />
              )}
            </Button>
            <a
              href={storeUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium text-[#4D443E] transition-colors hover:border-[#D6CCB9] hover:text-[#1F1A17] sm:inline-flex"
            >
              <span>{pickLang("View Store", "স্টোর দেখুন", locale)}</span>
              <ExternalLink size={12} strokeWidth={1.7} />
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <LanguageToggle locale={locale} onChange={setLocale} />
            <NotificationBell />

            {user ? (
              <div className="hidden items-center gap-2 border-l border-[#E7E0D6] pl-2.5 md:flex">
                <Avatar className="size-7">
                  {user.avatar_url ? (
                    <AvatarImage src={user.avatar_url} alt={user.full_name} />
                  ) : null}
                  <AvatarFallback className="bg-[#5B2333]/10 text-[11px] font-semibold text-[#5B2333]">
                    {getInitials(user.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="leading-tight">
                  <p className="max-w-[140px] truncate text-xs font-semibold text-[#1F1A17]">
                    {user.full_name}
                  </p>
                  <p className="text-[11px] capitalize text-[#6F655E]">{primaryRole}</p>
                </div>
              </div>
            ) : null}

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label={pickLang("Sign out", "লগআউট", locale)}
              title={pickLang("Sign out", "লগআউট", locale)}
            >
              <LogOut size={17} strokeWidth={1.6} />
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-6 print:max-w-none print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <RequireStaff>
      <AdminShellInner>{children}</AdminShellInner>
    </RequireStaff>
  );
}
