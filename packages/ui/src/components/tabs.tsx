"use client";

import { cn } from "@iona/utils";
import { Tabs as RadixTabs } from "radix-ui";
import * as React from "react";

export const Tabs = RadixTabs.Root;

interface PillRect {
  left: number;
  top: number;
  width: number;
  height: number;
  ready: boolean;
  animate: boolean;
}

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.List>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.List>
>(({ className, children, ...props }, ref) => {
  const localRef = React.useRef<HTMLDivElement | null>(null);
  const hasMountedRef = React.useRef(false);
  const [pill, setPill] = React.useState<PillRect>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
    animate: false,
  });

  const measureActive = React.useCallback((shouldAnimate: boolean) => {
    const listEl = localRef.current;
    if (!listEl) return;
    const activeEl = listEl.querySelector<HTMLElement>('[data-state="active"]');
    if (!activeEl) {
      setPill((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }

    const next: PillRect = {
      left: activeEl.offsetLeft,
      top: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
      ready: true,
      animate: shouldAnimate,
    };

    setPill((prev) => {
      if (
        prev.left === next.left &&
        prev.top === next.top &&
        prev.width === next.width &&
        prev.height === next.height &&
        prev.ready === next.ready
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  React.useLayoutEffect(() => {
    measureActive(false);
    hasMountedRef.current = true;
  }, [measureActive]);

  React.useEffect(() => {
    const listEl = localRef.current;
    if (!listEl) return;

    const mutationObserver = new MutationObserver(() => {
      measureActive(hasMountedRef.current);
    });
    mutationObserver.observe(listEl, {
      attributes: true,
      attributeFilter: ["data-state"],
      childList: true,
      subtree: true,
    });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => measureActive(false))
        : null;
    resizeObserver?.observe(listEl);

    return () => {
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
    };
  }, [measureActive]);

  return (
    <RadixTabs.List
      ref={(node) => {
        localRef.current = node;
        assignRef(ref, node);
      }}
      className={cn(
        "relative inline-flex h-10 items-center gap-1 rounded-lg border border-[#E7E0D6] bg-[#F4EFE8] p-1 text-[#6F655E]",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-0 rounded-md bg-white shadow-[0_1px_3px_rgba(31,26,23,0.08)]"
        style={{
          width: `${pill.width}px`,
          height: `${pill.height}px`,
          transform: `translate3d(${pill.left}px, ${pill.top}px, 0)`,
          opacity: pill.ready ? 1 : 0,
          transition: pill.animate
            ? "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), height 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease"
            : "opacity 150ms ease",
          willChange: "transform, width",
        }}
      />
      {children}
    </RadixTabs.List>
  );
});
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.Trigger>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.Trigger>
>(({ className, ...props }, ref) => (
  <RadixTabs.Trigger
    ref={ref}
    className={cn(
      "relative z-10 inline-flex h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#5B2333] disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-[#1F1A17] hover:text-[#1F1A17]",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.Content>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.Content>
>(({ className, ...props }, ref) => (
  <RadixTabs.Content
    ref={ref}
    className={cn(
      "mt-4 focus-visible:outline-none data-[state=active]:animate-[iona-fade-in_200ms_ease-out]",
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
