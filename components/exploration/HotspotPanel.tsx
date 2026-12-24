"use client";

import { useEffect, useRef } from "react";
import type { HotspotContent, HotspotKind } from "@/features/heritage/content";

const KIND_LABEL: Record<HotspotKind, { label: string; note: string; className: string }> = {
  documented: { label: "Documented", note: "Stated by reference sources", className: "text-emerald-300/90 before:bg-emerald-300/90" },
  tradition: { label: "Tradition", note: "Ethiopian Orthodox and local tradition", className: "text-bronze-2 before:bg-bronze-2" },
  interpretation: { label: "Interpretation", note: "A symbolic or scholarly reading", className: "text-sky-300/90 before:bg-sky-300/90" },
};

interface Props {
  hotspot: HotspotContent;
  onClose: () => void;
}

/** Information panel for one hotspot: right-hand drawer on wide screens, bottom sheet on narrow ones. */
export default function HotspotPanel({ hotspot, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const kind = KIND_LABEL[hotspot.kind];

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside
      role="dialog"
      aria-labelledby="hotspot-title"
      className="hero-rise absolute inset-x-3 bottom-3 max-h-[62dvh] overflow-y-auto rounded-2xl bg-basalt/92 p-6 shadow-2xl ring-1 ring-white/10 backdrop-blur-md [--rise-delay:0ms] md:inset-x-auto md:bottom-auto md:right-5 md:top-5 md:max-h-[calc(100dvh-2.5rem)] md:w-[400px]"
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className={`eyebrow inline-flex items-center gap-2 before:size-1.5 before:rounded-full before:content-[''] ${kind.className}`}
          title={kind.note}
        >
          {kind.label}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 -mt-2 rounded-full p-2 text-sand transition hover:bg-white/10 hover:text-limestone"
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <h2 id="hotspot-title" className="mt-3 font-display text-[1.75rem] leading-tight">
        {hotspot.title}
      </h2>
      <p className="mt-1 text-xs text-sand">{kind.note}</p>

      <div className="mt-5 space-y-4 text-[0.9375rem] leading-relaxed text-limestone-2">
        {hotspot.body.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
      </div>

      <div className="mt-6 border-t border-white/10 pt-4">
        <h3 className="eyebrow text-sand">Sources</h3>
        <ul className="mt-3 space-y-2 text-xs">
          {hotspot.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-bronze-2 underline-offset-2 hover:underline">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
