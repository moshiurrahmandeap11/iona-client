import { cn } from "@iona/utils";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium leading-tight whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#E7E0D6] bg-[#F4EFE8] text-[#4A413B]",
        brand: "border-[#E3C9D1] bg-[#F5ECEF] text-[#5B2333]",
        accent: "border-[#E4D1A6] bg-[#F8F1E2] text-[#7D5E22]",
        success: "border-[#BFE0CE] bg-[#EAF5EF] text-[#216E4E]",
        warning: "border-[#EAD3A5] bg-[#FBF3E4] text-[#8C5A16]",
        danger: "border-[#EABFC4] bg-[#FBECEE] text-[#9F2A34]",
        info: "border-[#C3D6E3] bg-[#EDF3F7] text-[#2C5470]",
        outline: "border-[#D6CCB9] bg-transparent text-[#4A413B]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
