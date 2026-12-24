"use client";

import ThreeCanvas from "@/components/exploration/ThreeCanvas";
import type { Experience } from "@/engine/core/Experience";
import { beteGiyorgis } from "@/features/heritage/bete-giyorgis/site";

interface Props {
  onFirstFrame: () => void;
  onError: () => void;
}

/**
 * The reconstruction as a slowly moving backdrop. Kept in its own module so the
 * engine and the site's geometry load only when the hero decides to show 3D.
 */
export default function HeroCanvas({ onFirstFrame, onError }: Props) {
  const handleReady = (experience: Experience) => {
    experience.events.addEventListener("ready", onFirstFrame, { once: true });
  };
  return <ThreeCanvas site={beteGiyorgis} preview onReady={handleReady} onError={onError} />;
}
