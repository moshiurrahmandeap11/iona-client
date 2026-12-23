"use client";

import { cn } from "@iona/utils";
import { Check } from "lucide-react";
import { Checkbox as RadixCheckbox } from "radix-ui";
import * as React from "react";

export const Checkbox = React.forwardRef<
  React.ComponentRef<typeof RadixCheckbox.Root>,
  React.ComponentPropsWithoutRef<typeof RadixCheckbox.Root>
>(({ className, ...props }, ref) => (
  <RadixCheckbox.Root
    ref={ref}
    className={cn(
      "peer flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-[#D6CCB9] bg-white text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B2333] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-[#5B2333] data-[state=checked]:bg-[#5B2333] cursor-pointer",
      className,
    )}
    {...props}
  >
    <RadixCheckbox.Indicator className="flex items-center justify-center text-current">
      <Check size={12} strokeWidth={2.5} />
    </RadixCheckbox.Indicator>
  </RadixCheckbox.Root>
));
Checkbox.displayName = "Checkbox";
