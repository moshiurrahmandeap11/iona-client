"use client";

import { useEffect, useRef } from "react";
import type { AtelierLook } from "./atelier-looks";
import { AtelierMorphScene } from "./atelier-morph-scene";

interface AtelierCanvasProps {
  activeLook: AtelierLook;
  allLooks: readonly AtelierLook[];
  scrollProgress: number;
  onReady?: () => void;
  onFallback?: () => void;
}

export function AtelierCanvas({
  activeLook,
  allLooks,
  scrollProgress,
  onReady,
  onFallback,
}: AtelierCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<AtelierMorphScene | null>(null);
  const initialLookRef = useRef<AtelierLook>(activeLook);
  const allLooksRef = useRef<readonly AtelierLook[]>(allLooks);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      const instance = new AtelierMorphScene(el, initialLookRef.current, allLooksRef.current, {
        onFirstFrame: () => onReady?.(),
        onFallback: () => onFallback?.(),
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
    sceneRef.current?.setLook(activeLook);
  }, [activeLook]);

  useEffect(() => {
    sceneRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full select-none"
      aria-label="Interactive 3D try-on lookbook for Sharee, Bangles and Borka"
    />
  );
}
