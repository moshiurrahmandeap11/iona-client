"use client";

import { Toaster as SonnerToaster, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      position="top-center"
      toastOptions={{
        style: {
          background: "#FFFFFF",
          border: "1px solid #E7E0D6",
          color: "#1F1A17",
          borderRadius: "10px",
          fontFamily: "var(--font-sans)",
          boxShadow: "0 8px 24px rgba(31, 26, 23, 0.08)",
        },
      }}
      {...props}
    />
  );
}

export { toast } from "sonner";
