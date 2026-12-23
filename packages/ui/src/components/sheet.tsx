"use client";

import { cn } from "@iona/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";
import * as React from "react";

export const Sheet = RadixDialog.Root;
export const SheetTrigger = RadixDialog.Trigger;
export const SheetClose = RadixDialog.Close;
export const SheetPortal = RadixDialog.Portal;

export const SheetOverlay = React.forwardRef<
  React.ComponentRef<typeof RadixDialog.Overlay>,
  React.ComponentPropsWithoutRef<typeof RadixDialog.Overlay>
>(({ className, ...props }, ref) => (
  <RadixDialog.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-[#1F1A17]/40 backdrop-blur-[2px] data-[state=open]:animate-[iona-fade-in_160ms_ease-out] data-[state=closed]:animate-[iona-fade-out_120ms_ease-in]",
      className,
    )}
    {...props}
  />
));
SheetOverlay.displayName = "SheetOverlay";

const sheetVariants = cva(
  "fixed z-50 flex flex-col bg-[#FAF8F5] shadow-[0_16px_40px_rgba(31,26,23,0.16)] focus:outline-none",
  {
    variants: {
      side: {
        right:
          "inset-y-0 right-0 h-full w-[min(420px,100vw)] border-l border-[#E7E0D6] data-[state=open]:animate-[iona-sheet-in-right_220ms_var(--iona-ease)]",
        left:
          "inset-y-0 left-0 h-full w-[min(320px,88vw)] border-r border-[#E7E0D6] data-[state=open]:animate-[iona-sheet-in-left_220ms_var(--iona-ease)]",
        bottom:
          "inset-x-0 bottom-0 max-h-[88vh] rounded-t-2xl border-t border-[#E7E0D6] data-[state=open]:animate-[iona-sheet-in-bottom_220ms_var(--iona-ease)]",
        top:
          "inset-x-0 top-0 max-h-[88vh] rounded-b-2xl border-b border-[#E7E0D6] data-[state=open]:animate-[iona-sheet-in-top_220ms_var(--iona-ease)]",
      },
    },
    defaultVariants: {
      side: "right",
    },
  },
);

export interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof RadixDialog.Content>,
    VariantProps<typeof sheetVariants> {
  hideClose?: boolean;
}

export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof RadixDialog.Content>,
  SheetContentProps
>(({ side = "right", className, children, hideClose = false, ...props }, ref) => (
  <SheetPortal>
    <SheetOverlay />
    <RadixDialog.Content
      ref={ref}
      className={cn(sheetVariants({ side }), className)}
      {...props}
    >
      {children}
      {!hideClose ? (
        <RadixDialog.Close
          aria-label="বন্ধ করুন"
          className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-[#6F655E] transition-colors hover:bg-[#EFEAE2] hover:text-[#1F1A17] focus-visible:outline-2 focus-visible:outline-[#5B2333] cursor-pointer"
        >
          <X size={18} strokeWidth={1.5} />
        </RadixDialog.Close>
      ) : null}
    </RadixDialog.Content>
  </SheetPortal>
));
SheetContent.displayName = "SheetContent";

export function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 border-b border-[#E7E0D6] px-5 py-4 pr-12 text-left",
        className,
      )}
      {...props}
    />
  );
}

export function SheetBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex-1 overflow-y-auto px-5 py-4", className)} {...props} />;
}

export function SheetFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-t border-[#E7E0D6] bg-white px-5 py-4",
        className,
      )}
      {...props}
    />
  );
}

export const SheetTitle = React.forwardRef<
  React.ComponentRef<typeof RadixDialog.Title>,
  React.ComponentPropsWithoutRef<typeof RadixDialog.Title>
>(({ className, ...props }, ref) => (
  <RadixDialog.Title
    ref={ref}
    className={cn("font-serif text-lg font-medium text-[#1F1A17]", className)}
    {...props}
  />
));
SheetTitle.displayName = "SheetTitle";

export const SheetDescription = React.forwardRef<
  React.ComponentRef<typeof RadixDialog.Description>,
  React.ComponentPropsWithoutRef<typeof RadixDialog.Description>
>(({ className, ...props }, ref) => (
  <RadixDialog.Description
    ref={ref}
    className={cn("text-sm text-[#6F655E]", className)}
    {...props}
  />
));
SheetDescription.displayName = "SheetDescription";
