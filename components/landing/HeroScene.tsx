"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

/**
 * Whether this device should get the live 3D hero rather than the still image:
 * WebGL 2, a wide screen with a mouse, no data saver, no reduced-motion preference.
 */
function canShow3D(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return false;
  if (!window.matchMedia("(min-width: 768px) and (pointer: fine)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

/**
 * Starts the 3D backdrop once the page is idle, and fades it in over the poster
 * image after its first frame. Anything that fails leaves the poster in place.
 */
export default function HeroScene() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!canShow3D()) return;
    const start = () => setEnabled(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 1200);
    return () => clearTimeout(id);
  }, []);

  if (!enabled) return null;
  return (
    <div aria-hidden className={`absolute inset-0 transition-opacity duration-[1800ms] ease-out ${visible ? "opacity-100" : "opacity-0"}`}>
      <HeroCanvas onFirstFrame={() => setVisible(true)} onError={() => setEnabled(false)} />
    </div>
  );
}
