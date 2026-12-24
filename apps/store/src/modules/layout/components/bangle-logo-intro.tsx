"use client";

import { cn } from "@iona/utils";
import { useEffect, useState } from "react";

export const BANGLE_DOCK_ATTR = "data-iona-bangle-dock";

const STANDING_SRC = "/images/bangle-standing.png";
const FLAT_SRC = "/images/bangle-flat.png";

/**
 * Exact stacked geometry matching the reference composition:
 * - flat horizontal bangle anchored near the bottom
 * - standing vertical bangle resting inside/above it
 */
export function BanglePairLayers({
  flatClassName,
  standingClassName,
  flatStyle,
  standingStyle,
}: {
  flatClassName?: string;
  standingClassName?: string;
  flatStyle?: React.CSSProperties;
  standingStyle?: React.CSSProperties;
}) {
  return (
    <>
      <img
        src={FLAT_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={cn(
          "pointer-events-none absolute bottom-[3%] left-[5%] z-10 w-[90%] select-none object-contain",
          flatClassName,
        )}
        style={flatStyle}
      />
      <img
        src={STANDING_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={cn(
          "pointer-events-none absolute left-[31%] top-[5%] z-20 h-[70%] w-auto select-none object-contain",
          standingClassName,
        )}
        style={standingStyle}
      />
    </>
  );
}

/**
 * Permanent docked bangle mark placed to the left of the IONA wordmark.
 */
export function BangleDockMark({
  visible = true,
  className,
}: {
  visible?: boolean;
  className?: string;
}) {
  return (
    <span
      {...{ [BANGLE_DOCK_ATTR]: "true" }}
      aria-hidden="true"
      className={cn(
        "relative inline-block size-9 shrink-0 sm:size-10",
        visible ? "opacity-100" : "opacity-0",
        className,
      )}
    >
      <BanglePairLayers />
    </span>
  );
}

type IntroPhase = "idle" | "enter" | "gather" | "dock" | "handoff" | "done";

/**
 * Launch animation:
 * 1. Both separate bangle objects fly into the center over a frosted blurred backdrop.
 * 2. They come together in the exact stacked pose from the reference photo.
 * 3. Together they shrink & glide smoothly to the left of the IONA logo in the header
 *    with a zero-blink seamless handoff.
 */
export function BangleLogoIntro({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<IntroPhase>("idle");
  const [dockTransform, setDockTransform] = useState<string>("translate(0px, 0px) scale(1)");

  useEffect(() => {
    // Respect reduced motion preference
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setPhase("done");
      onComplete?.();
      return;
    }

    // Preload both PNGs immediately
    const img1 = new window.Image();
    img1.src = STANDING_SRC;
    const img2 = new window.Image();
    img2.src = FLAT_SRC;

    setPhase("enter");

    let raf1 = 0;
    let raf2 = 0;
    let rafHandoff1 = 0;
    let rafHandoff2 = 0;
    const timers: number[] = [];

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setPhase("gather");
      });
    });

    // After coming together and pausing briefly in the center, travel to the header logo dock
    timers.push(
      window.setTimeout(() => {
        const dockEl = document.querySelector<HTMLElement>(`[${BANGLE_DOCK_ATTR}="true"]`);
        const stageSize = Math.min(260, window.innerWidth * 0.58);

        if (dockEl) {
          const rect = dockEl.getBoundingClientRect();
          const dockCx = rect.left + rect.width / 2;
          const dockCy = rect.top + rect.height / 2;
          const vpCx = window.innerWidth / 2;
          const vpCy = window.innerHeight / 2;
          const dx = dockCx - vpCx;
          const dy = dockCy - vpCy;
          const scale = rect.width / stageSize;
          setDockTransform(`translate(${dx}px, ${dy}px) scale(${scale})`);
        } else {
          setDockTransform("translate(-40vw, -45vh) scale(0.15)");
        }

        setPhase("dock");
      }, 1350),
    );

    // Seamless zero-blink handoff:
    // 1. Reveal the real header dock mark underneath while the flying overlay is still on top.
    // 2. Unmount the overlay two animation frames later so the browser has already painted the dock mark.
    timers.push(
      window.setTimeout(() => {
        setPhase("handoff");
        onComplete?.();
        rafHandoff1 = window.requestAnimationFrame(() => {
          rafHandoff2 = window.requestAnimationFrame(() => {
            setPhase("done");
          });
        });
      }, 2200),
    );

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.cancelAnimationFrame(rafHandoff1);
      window.cancelAnimationFrame(rafHandoff2);
      for (const id of timers) window.clearTimeout(id);
    };
  }, [onComplete]);

  if (phase === "idle" || phase === "done") return null;

  const isEntering = phase === "enter";
  const isDocking = phase === "dock" || phase === "handoff";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-[100] flex items-center justify-center",
      )}
    >
      {/* Translucent frosted glass backdrop fades out smoothly as the bangles glide to the logo */}
      <div
        className={cn(
          "absolute inset-0 bg-[#FAF8F5]/40 backdrop-blur-md transition-opacity duration-700 ease-out",
          isDocking ? "opacity-0" : "opacity-100",
        )}
      />

      {/* Unified center stage that travels to the logo dock */}
      <div
        className="relative"
        style={{
          width: "min(260px, 58vw)",
          height: "min(260px, 58vw)",
          transform: isDocking ? dockTransform : "translate(0px, 0px) scale(1)",
          transformOrigin: "center center",
          transition: isDocking
            ? "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)"
            : "none",
          willChange: "transform",
        }}
      >
        {/* Subtle warm ambient glow while united in the center */}
        <div
          className={cn(
            "absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(182,141,64,0.26)_0%,rgba(182,141,64,0)_70%)] transition-opacity duration-500",
            phase === "gather" ? "opacity-100" : "opacity-0",
          )}
        />

        <BanglePairLayers
          flatStyle={{
            opacity: isEntering ? 0 : 1,
            transform: isEntering
              ? "translate(-52vw, 18vh) rotate(-20deg) scale(0.82)"
              : "translate(0px, 0px) rotate(0deg) scale(1)",
            transition:
              "transform 920ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms ease-out, filter 600ms ease-out",
            filter: isDocking
              ? "drop-shadow(0 0px 0px rgba(31, 26, 23, 0))"
              : "drop-shadow(0 14px 20px rgba(31, 26, 23, 0.16))",
            willChange: "transform, opacity",
          }}
          standingStyle={{
            opacity: isEntering ? 0 : 1,
            transform: isEntering
              ? "translate(52vw, -24vh) rotate(24deg) scale(0.82)"
              : "translate(0px, 0px) rotate(0deg) scale(1)",
            transition:
              "transform 980ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms ease-out, filter 600ms ease-out",
            filter: isDocking
              ? "drop-shadow(0 0px 0px rgba(31, 26, 23, 0))"
              : "drop-shadow(0 16px 22px rgba(31, 26, 23, 0.18))",
            willChange: "transform, opacity",
          }}
        />
      </div>
    </div>
  );
}
