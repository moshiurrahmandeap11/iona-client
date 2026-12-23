import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  Boxes,
  CreditCard,
  FolderTree,
  History,
  Image,
  LayoutDashboard,
  MessageSquareText,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  TicketPercent,
  Truck,
  Users,
} from "lucide-react";

export interface NavItemConfig {
  href: string;
  labelBn: string;
  labelEn: string;
  icon: LucideIcon;
  permission?: string;
  anyOf?: readonly string[];
  exact?: boolean;
}

export interface NavGroupConfig {
  id: string;
  labelBn: string;
  labelEn: string;
  items: NavItemConfig[];
}

export const ADMIN_NAV_GROUPS: NavGroupConfig[] = [
  {
    id: "overview",
    labelBn: "সারসংক্ষেপ",
    labelEn: "Overview",
    items: [
      {
        href: "/",
        labelBn: "ড্যাশবোর্ড",
        labelEn: "Dashboard",
        icon: LayoutDashboard,
        permission: "dashboard:read",
        exact: true,
      },
    ],
  },
  {
    id: "operations",
    labelBn: "অপারেশনস",
    labelEn: "Operations",
    items: [
      {
        href: "/orders",
        labelBn: "অর্ডার",
        labelEn: "Orders",
        icon: ShoppingBag,
        permission: "order:read",
      },
      {
        href: "/payments",
        labelBn: "পেমেন্ট ও বিকাশ",
        labelEn: "Payments & bKash",
        icon: CreditCard,
        permission: "payment:read",
      },
      {
        href: "/shipments",
        labelBn: "শিপমেন্ট ও জোন",
        labelEn: "Shipments & Zones",
        icon: Truck,
        permission: "shipment:read",
      },
    ],
  },
  {
    id: "catalog",
    labelBn: "ক্যাটালগ ও স্টোর",
    labelEn: "Catalog & Store",
    items: [
      {
        href: "/products",
        labelBn: "পণ্য",
        labelEn: "Products",
        icon: Package,
        permission: "product:read",
      },
      {
        href: "/categories",
        labelBn: "ক্যাটাগরি",
        labelEn: "Categories",
        icon: FolderTree,
        permission: "category:read",
      },
      {
        href: "/media",
        labelBn: "মিডিয়া লাইব্রেরি",
        labelEn: "Media Library",
        icon: Image,
        anyOf: ["media:upload", "media:delete", "product:read"],
      },
      {
        href: "/inventory",
        labelBn: "ইনভেন্টরি",
        labelEn: "Inventory",
        icon: Boxes,
        permission: "inventory:read",
      },
      {
        href: "/coupons",
        labelBn: "কুপন",
        labelEn: "Coupons",
        icon: TicketPercent,
        permission: "coupon:read",
      },
      {
        href: "/reviews",
        labelBn: "রিভিউ",
        labelEn: "Reviews",
        icon: Star,
        permission: "review:read",
      },
    ],
  },
  {
    id: "engagement",
    labelBn: "গ্রাহক ও সাপোর্ট",
    labelEn: "Customers & Support",
    items: [
      {
        href: "/customers",
        labelBn: "গ্রাহক ও স্টাফ",
        labelEn: "Customers & Staff",
        icon: Users,
        permission: "user:read",
      },
      {
        href: "/support",
        labelBn: "সাপোর্ট ইনবক্স",
        labelEn: "Support Inbox",
        icon: MessageSquareText,
        permission: "support:read",
      },
      {
        href: "/chatbot",
        labelBn: "AI অ্যাসিস্ট্যান্ট",
        labelEn: "AI Assistant",
        icon: Sparkles,
        anyOf: ["chatbot:use", "chatbot:manage"],
      },
    ],
  },
  {
    id: "system",
    labelBn: "সিস্টেম",
    labelEn: "System",
    items: [
      {
        href: "/reports",
        labelBn: "রিপোর্ট",
        labelEn: "Reports",
        icon: BarChart3,
        permission: "report:read",
      },
      {
        href: "/rbac",
        labelBn: "রোল ও পারমিশন",
        labelEn: "Roles & RBAC",
        icon: ShieldCheck,
        permission: "role:read",
      },
      {
        href: "/notifications",
        labelBn: "নোটিফিকেশন",
        labelEn: "Notifications",
        icon: Bell,
      },
      {
        href: "/audit-logs",
        labelBn: "অডিট লগ",
        labelEn: "Audit Logs",
        icon: History,
        permission: "audit:read",
      },
      {
        href: "/settings",
        labelBn: "সেটিংস",
        labelEn: "Settings",
        icon: Settings,
        permission: "settings:read",
      },
    ],
  },
];
