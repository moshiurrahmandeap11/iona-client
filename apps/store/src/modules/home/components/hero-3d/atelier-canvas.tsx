"use client";

import { useEffect, useRef } from "react";
import type { BanglePreset, FinishMode, StackSize, ViewAngle } from "./atelier-looks";
import { IonaBanglesAtelier } from "./iona-glb-atelier";

interface AtelierCanvasProps {
  preset: BanglePreset;
  finish: FinishMode;
  stackSize: StackSize;
  showCrowns: boolean;
  spread: number;
  autoRotate: boolean;
  looseDetached?: boolean;
  viewCommand: { angle: ViewAngle; seq: number } | null;
  resetSignal: number;
  onReady?: () => void;
  onAutoRotateChange?: (rotating: boolean) => void;
  onFallback?: () => void;
}

export function AtelierCanvas({
  preset,
  finish,
  stackSize,
  showCrowns,
  spread,
  autoRotate,
  looseDetached = false,
  viewCommand,
  resetSignal,
  onReady,
  onAutoRotateChange,
  onFallback,
}: AtelierCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<IonaBanglesAtelier | null>(null);
  const initRef = useRef({ preset, finish, stackSize, showCrowns, spread, autoRotate, looseDetached });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      const instance = new IonaBanglesAtelier(el, initRef.current, {
        onReady: () => onReady?.(),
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
    engineRef.current?.updateState({ preset, finish, stackSize, showCrowns, spread, autoRotate, looseDetached });
  }, [preset, finish, stackSize, showCrowns, spread, autoRotate, looseDetached]);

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
      aria-label="Interactive showcase for Iona handcrafted glass bangles"
    />
  );
}
