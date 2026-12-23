import { cn } from "@iona/utils";
import * as React from "react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-[88px] w-full rounded-lg border border-[#E7E0D6] bg-white px-3 py-2.5 text-sm text-[#1F1A17] placeholder:text-[#8E847C] transition-colors duration-150 focus-visible:border-[#5B2333] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B2333]/15 disabled:cursor-not-allowed disabled:bg-[#F4EFE8] disabled:opacity-60",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";
