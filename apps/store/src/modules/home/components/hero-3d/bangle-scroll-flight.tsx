"use client";

import { useEffect, useRef } from "react";
import type { BanglePreset, FinishMode } from "./atelier-looks";
import { BangleScrollScene } from "./bangle-scroll-scene";

interface BangleScrollFlightProps {
  preset: BanglePreset;
  finish: FinishMode;
  onDetachChange?: (detached: boolean) => void;
}

export function BangleScrollFlight({
  preset,
  finish,
  onDetachChange,
}: BangleScrollFlightProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BangleScrollScene | null>(null);
  const initRef = useRef({ preset, finish, onDetachChange });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      const instance = new BangleScrollScene(
        el,
        initRef.current.preset,
        initRef.current.finish,
        (detached) => initRef.current.onDetachChange?.(detached),
      );
      engineRef.current = instance;
      return () => {
        instance.dispose();
        engineRef.current = null;
      };
    } catch {
      return undefined;
    }
  }, []);

  useEffect(() => {
    engineRef.current?.updateAppearance(preset, finish);
  }, [preset, finish]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-30"
      aria-hidden="true"
    />
  );
}
