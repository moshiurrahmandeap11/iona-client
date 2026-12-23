import type { LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  labelBn: string;
  labelEn: string;
  icon: LucideIcon;
  matchExact?: boolean;
  section?: "main" | "account";
}
