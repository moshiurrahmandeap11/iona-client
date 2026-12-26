"use client";

import { useEffect, useRef } from "react";
import { IonaHero3DScene } from "./iona-3d-scene";
import type { HeroAtelierPreset } from "./presets";

interface Iona3DCanvasProps {
  preset: HeroAtelierPreset;
  exploded: boolean;
  scrollProgress: number;
  onReady?: () => void;
  onFallback?: () => void;
}

export function Iona3DCanvas({
  preset,
  exploded,
  scrollProgress,
  onReady,
  onFallback,
}: Iona3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<IonaHero3DScene | null>(null);
  const initialPresetRef = useRef<HeroAtelierPreset>(preset);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    try {
      const instance = new IonaHero3DScene(el, initialPresetRef.current, {
        onFirstFrame: () => onReady?.(),
        onContextLost: () => onFallback?.(),
      });
      sceneRef.current = instance;
      return () => {
        instance.dispose();
        sceneRef.current = null;
      };
    } catch {
      onFallback?.();
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setPreset(preset);
  }, [preset]);

  useEffect(() => {
    sceneRef.current?.setExploded(exploded);
  }, [exploded]);

  useEffect(() => {
    sceneRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full select-none"
      aria-label="Interactive 3D Sharee silk drape and glass bangles showcase"
    />
  );
}
