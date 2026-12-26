"use client";

import { useEffect, useRef } from "react";
import type { GlbPreset, ViewAngle } from "./atelier-looks";
import { IonaGlbAtelier } from "./iona-glb-atelier";

interface AtelierCanvasProps {
  activePreset: GlbPreset;
  explodeAmount: number;
  autoRotate: boolean;
  viewCommand: { angle: ViewAngle; seq: number } | null;
  resetSignal: number;
  onReady?: () => void;
  onLoading?: (loading: boolean) => void;
  onAutoRotateChange?: (rotating: boolean) => void;
  onFallback?: () => void;
}

export function AtelierCanvas({
  activePreset,
  explodeAmount,
  autoRotate,
  viewCommand,
  resetSignal,
  onReady,
  onLoading,
  onAutoRotateChange,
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
        onAutoRotateChange: (r) => onAutoRotateChange?.(r),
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
    engineRef.current?.setExplodeAmount(explodeAmount);
  }, [explodeAmount]);

  useEffect(() => {
    engineRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    if (viewCommand) engineRef.current?.setViewAngle(viewCommand.angle);
  }, [viewCommand]);

  useEffect(() => {
    if (resetSignal > 0) engineRef.current?.resetView();
  }, [resetSignal]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full select-none"
      aria-label="Interactive showcase for Iona sharee, bangles and borka"
    />
  );
}
