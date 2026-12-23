"use client";

import { cn } from "@iona/utils";
import { Label as RadixLabel } from "radix-ui";
import * as React from "react";

export interface LabelProps extends React.ComponentPropsWithoutRef<typeof RadixLabel.Root> {}

export const Label = React.forwardRef<
  React.ComponentRef<typeof RadixLabel.Root>,
  LabelProps
>(({ className, ...props }, ref) => (
  <RadixLabel.Root
    ref={ref}
    className={cn(
      "text-sm font-medium leading-none text-[#1F1A17] peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";
