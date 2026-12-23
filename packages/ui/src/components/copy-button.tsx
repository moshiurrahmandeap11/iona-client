"use client";

import { DEFAULT_LOCALE, type Locale, cn } from "@iona/utils";
import { Check, Copy } from "lucide-react";
import * as React from "react";
import { Button, type ButtonProps } from "./button";

export interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "value"> {
  value: string;
  label?: string;
  copiedLabel?: string;
  locale?: Locale;
  onCopied?: (value: string) => void;
}

export function CopyButton({
  value,
  label,
  copiedLabel,
  locale = DEFAULT_LOCALE,
  variant = "secondary",
  size = "sm",
  className,
  onCopied,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied?.(value);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for older mobile WebViews
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        onCopied?.(value);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const idleText = label ?? (locale === "bn" ? "কপি" : "Copy");
  const doneText = copiedLabel ?? (locale === "bn" ? "কপি হয়েছে" : "Copied");

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      aria-label={copied ? doneText : idleText}
      className={cn(
        copied && "border-[#BFE0CE] bg-[#EAF5EF] text-[#216E4E] hover:bg-[#EAF5EF]",
        className,
      )}
      {...props}
    >
      {copied ? (
        <Check size={14} strokeWidth={1.75} />
      ) : (
        <Copy size={14} strokeWidth={1.5} />
      )}
      {size === "icon" || size === "icon-sm" ? null : (
        <span>{copied ? doneText : idleText}</span>
      )}
    </Button>
  );
}
