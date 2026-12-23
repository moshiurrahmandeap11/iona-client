import {
  Bot,
  Heart,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Package,
  ShieldCheck,
  Star,
  User,
} from "lucide-react";
import type { NavItem } from "./types";

export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    labelBn: "ওভারভিউ",
    labelEn: "Overview",
    icon: LayoutDashboard,
    matchExact: true,
    section: "main",
  },
  {
    href: "/orders",
    labelBn: "আমার অর্ডার",
    labelEn: "My Orders",
    icon: Package,
    section: "main",
  },
  {
    href: "/wishlist",
    labelBn: "উইশলিস্ট",
    labelEn: "Wishlist",
    icon: Heart,
    section: "main",
  },
  {
    href: "/reviews",
    labelBn: "আমার রিভিউ",
    labelEn: "My Reviews",
    icon: Star,
    section: "main",
  },
  {
    href: "/addresses",
    labelBn: "ঠিকানা",
    labelEn: "Addresses",
    icon: MapPin,
    section: "main",
  },
  {
    href: "/chats",
    labelBn: "এআই চ্যাট হিস্টোরি",
    labelEn: "AI Chat History",
    icon: Bot,
    section: "main",
  },
  {
    href: "/support",
    labelBn: "সাপোর্ট",
    labelEn: "Support",
    icon: MessageSquare,
    section: "main",
  },
  {
    href: "/profile",
    labelBn: "প্রোফাইল",
    labelEn: "Profile",
    icon: User,
    section: "account",
  },
  {
    href: "/security",
    labelBn: "নিরাপত্তা",
    labelEn: "Security",
    icon: ShieldCheck,
    section: "account",
  },
];

export function isNavActive(pathname: string, item: NavItem): boolean {
  if (item.matchExact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function getActiveNavItem(pathname: string): NavItem | undefined {
  return DASHBOARD_NAV_ITEMS.find((item) => isNavActive(pathname, item));
}
