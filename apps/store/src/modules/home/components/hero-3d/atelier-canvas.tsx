"use client";

import { useEffect, useRef } from "react";
import type { GlbPreset } from "./atelier-looks";
import { IonaGlbAtelier } from "./iona-glb-atelier";

interface AtelierCanvasProps {
  activePreset: GlbPreset;
  exploded: boolean;
  resetSignal: number;
  onReady?: () => void;
  onLoading?: (loading: boolean) => void;
  onFallback?: () => void;
}

export function AtelierCanvas({
  activePreset,
  exploded,
  resetSignal,
  onReady,
  onLoading,
  onFallback,
}: AtelierCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<IonaGlbAtelier | null>(null);
  const initPresetRef = useRef<GlbPreset>(activePreset);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      const instance = new IonaGlbAtelier(el, initPresetRef.current, {
        onFirstModelReady: () => onReady?.(),
        onModelLoading: (l) => onLoading?.(l),
        onFallback: () => onFallback?.(),
      });
      engineRef.current = instance;
      return () => {
        instance.dispose();
        engineRef.current = null;
      };
    } catch {
      onFallback?.();
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setPreset(activePreset);
  }, [activePreset]);

  useEffect(() => {
    engineRef.current?.setExploded(exploded);
  }, [exploded]);

  useEffect(() => {
    if (resetSignal > 0) engineRef.current?.resetView();
  }, [resetSignal]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full select-none"
      aria-label="Interactive 3D GLB model viewer for Sharee, Bangles and Borka"
    />
  );
}
