import { cn } from "@iona/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[background-color,border-color,color,transform,opacity] duration-150 ease-[var(--iona-ease)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B2333] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#5B2333] text-white shadow-[0_1px_2px_rgba(31,26,23,0.08)] hover:bg-[#461A26]",
        secondary:
          "border border-[#E7E0D6] bg-white text-[#1F1A17] shadow-[0_1px_2px_rgba(31,26,23,0.03)] hover:bg-[#F4EFE8] hover:border-[#D6CCB9]",
        outline:
          "border border-[#D6CCB9] bg-transparent text-[#1F1A17] hover:bg-[#F4EFE8]",
        ghost: "text-[#4A413B] hover:bg-[#EFEAE2] hover:text-[#1F1A17]",
        accent: "bg-[#B68D40] text-white hover:bg-[#9C7631]",
        destructive:
          "bg-[#9F2A34] text-white hover:bg-[#842029]",
        link: "text-[#5B2333] underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "h-8 rounded-md px-3 text-xs",
        default: "h-10 px-4 text-sm",
        lg: "h-11 px-6 text-sm",
        icon: "h-9 w-9 p-0",
        "icon-sm": "h-8 w-8 rounded-md p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
