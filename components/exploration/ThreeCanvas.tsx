"use client";

import { useEffect, useRef } from "react";
import { Experience } from "@/engine/core/Experience";
import type { SiteDefinition } from "@/engine/types";

interface Props {
  site: SiteDefinition;
  initialView?: string;
  /** Lightweight, non-interactive backdrop (see Experience). */
  preview?: boolean;
  onReady?: (experience: Experience) => void;
  onError?: (error: Error) => void;
}

/** Mounts one Experience for the component's lifetime and tears it down on unmount. */
export default function ThreeCanvas({ site, initialView, preview = false, onReady, onError }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Callbacks are read through refs so a parent re-render never rebuilds the scene.
  const callbacks = useRef({ onReady, onError });
  useEffect(() => {
    callbacks.current = { onReady, onError };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let experience: Experience | undefined;
    try {
      experience = new Experience(container, site, initialView, { preview });
      callbacks.current.onReady?.(experience);
    } catch (e) {
      callbacks.current.onError?.(e instanceof Error ? e : new Error(String(e)));
    }
    return () => experience?.dispose();
  }, [site, initialView, preview]);

  return <div ref={containerRef} className="absolute inset-0" />;
}
