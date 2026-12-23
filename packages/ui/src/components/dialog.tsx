"use client";

import { cn } from "@iona/utils";
import { X } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";
import * as React from "react";

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogPortal = RadixDialog.Portal;
export const DialogClose = RadixDialog.Close;

export const DialogOverlay = React.forwardRef<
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
DialogOverlay.displayName = "DialogOverlay";

export const DialogContent = React.forwardRef<
  React.ComponentRef<typeof RadixDialog.Content>,
  React.ComponentPropsWithoutRef<typeof RadixDialog.Content> & { hideClose?: boolean }
>(({ className, children, hideClose = false, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <RadixDialog.Content
      ref={ref}
      className={cn(
        "fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-2xl border border-[#E7E0D6] bg-white p-6 shadow-[0_16px_40px_rgba(31,26,23,0.14)] focus:outline-none data-[state=open]:animate-[iona-dialog-in_180ms_var(--iona-ease)]",
        className,
      )}
      {...props}
    >
      {children}
      {!hideClose ? (
        <RadixDialog.Close
          aria-label="বন্ধ করুন"
          className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-[#6F655E] transition-colors hover:bg-[#F4EFE8] hover:text-[#1F1A17] focus-visible:outline-2 focus-visible:outline-[#5B2333] cursor-pointer"
        >
          <X size={16} strokeWidth={1.5} />
        </RadixDialog.Close>
      ) : null}
    </RadixDialog.Content>
  </DialogPortal>
));
DialogContent.displayName = "DialogContent";

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1.5 pr-8 text-left", className)} {...props} />;
}

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

export const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof RadixDialog.Title>,
  React.ComponentPropsWithoutRef<typeof RadixDialog.Title>
>(({ className, ...props }, ref) => (
  <RadixDialog.Title
    ref={ref}
    className={cn("font-serif text-lg font-medium leading-snug text-[#1F1A17]", className)}
    {...props}
  />
));
DialogTitle.displayName = "DialogTitle";

export const DialogDescription = React.forwardRef<
  React.ComponentRef<typeof RadixDialog.Description>,
  React.ComponentPropsWithoutRef<typeof RadixDialog.Description>
>(({ className, ...props }, ref) => (
  <RadixDialog.Description
    ref={ref}
    className={cn("text-sm leading-relaxed text-[#6F655E]", className)}
    {...props}
  />
));
DialogDescription.displayName = "DialogDescription";
