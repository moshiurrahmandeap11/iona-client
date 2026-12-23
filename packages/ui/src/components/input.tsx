import { cn } from "@iona/utils";
import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex h-10 w-full rounded-lg border border-[#E7E0D6] bg-white px-3 text-sm text-[#1F1A17] placeholder:text-[#8E847C] transition-colors duration-150 focus-visible:border-[#5B2333] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B2333]/15 disabled:cursor-not-allowed disabled:bg-[#F4EFE8] disabled:opacity-60",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";
