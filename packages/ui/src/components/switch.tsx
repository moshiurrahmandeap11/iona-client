"use client";

import { cn } from "@iona/utils";
import { Switch as RadixSwitch } from "radix-ui";
import * as React from "react";

export const Switch = React.forwardRef<
  React.ComponentRef<typeof RadixSwitch.Root>,
  React.ComponentPropsWithoutRef<typeof RadixSwitch.Root>
>(({ className, ...props }, ref) => (
  <RadixSwitch.Root
    ref={ref}
    className={cn(
      "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-[#D6CCB9] p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B2333] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-[#5B2333]",
      className,
    )}
    {...props}
  >
    <RadixSwitch.Thumb
      className={cn(
        "pointer-events-none block size-4 rounded-full bg-white shadow-[0_1px_2px_rgba(31,26,23,0.18)] transition-transform duration-150 ease-[var(--iona-ease)] data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0",
      )}
    />
  </RadixSwitch.Root>
));
Switch.displayName = "Switch";
