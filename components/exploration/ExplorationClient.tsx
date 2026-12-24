"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Experience, ExperienceMode } from "@/engine/core/Experience";
import type { SiteDefinition } from "@/engine/types";
import type { HotspotContent } from "@/features/heritage/content";
import HotspotPanel from "./HotspotPanel";

// WebGL only exists in the browser, so the canvas is never server-rendered.
const ThreeCanvas = dynamic(() => import("./ThreeCanvas"), { ssr: false });

function initialViewFromUrl(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return new URLSearchParams(window.location.search).get("view") ?? undefined;
}

interface Props {
  site: SiteDefinition;
  /** Content for the site's hotspots (the same ids as `site.hotspots`). */
  hotspots: HotspotContent[];
  /** Shown under the title, e.g. "Lalibela, Ethiopia". */
  location: string;
}

/** The exploration screen for one heritage site: 3D view, title, discoveries, viewpoints, walking. */
export default function ExplorationClient({ site, hotspots: HOTSPOTS, location }: Props) {
  const [experience, setExperience] = useState<Experience | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [initialView] = useState(initialViewFromUrl);
  const [view, setView] = useState<string>(() => initialView ?? site.defaultView);
  const [mode, setMode] = useState<ExperienceMode>("orbit");
  const [locked, setLocked] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [discovered, setDiscovered] = useState<ReadonlySet<string>>(new Set());
  /** Layers the visitor has switched away from their default visibility. */
  const [layerShown, setLayerShown] = useState<Record<string, boolean>>({});
  const closePanel = useCallback(() => {
    setOpenId(null);
    experience?.hotspots?.clearSelection();
  }, [experience]);

  // Mirror the engine's mode and pointer-lock state; updates arrive as events, not per frame.
  useEffect(() => {
    if (!experience) return;
    const onMode = () => {
      setMode(experience.mode);
      if (experience.mode === "orbit") setView(experience.site.defaultView);
    };
    const onLock = () => setLocked(experience.pointerLocked);
    const onFocus = (e: Event) => setFocusedId((e as CustomEvent<string | null>).detail);
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setOpenId(id);
      setDiscovered((prev) => new Set(prev).add(id));
    };
    experience.events.addEventListener("modechange", onMode);
    experience.events.addEventListener("lockchange", onLock);
    experience.hotspots?.addEventListener("focus", onFocus);
    experience.hotspots?.addEventListener("open", onOpen);
    return () => {
      experience.events.removeEventListener("modechange", onMode);
      experience.events.removeEventListener("lockchange", onLock);
      experience.hotspots?.removeEventListener("focus", onFocus);
      experience.hotspots?.removeEventListener("open", onOpen);
    };
  }, [experience]);

  const handleReady = (exp: Experience) => {
    setExperience(exp);
    // Development hook for comparing camera views against reference photos.
    if (process.env.NODE_ENV === "development") Object.assign(window, { __experience: exp });
  };

  const focused = focusedId ? HOTSPOTS.find((h) => h.id === focusedId) : undefined;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-basalt text-limestone">
      <ThreeCanvas site={site} initialView={initialView} onReady={handleReady} onError={setError} />

      {!experience && !error && (
        <div className="absolute inset-0 grid place-items-center bg-basalt" role="status">
          <div className="text-center">
            <p className="eyebrow text-bronze">{location}</p>
            <p className="mt-3 font-display text-3xl">Preparing {site.name}</p>
            <div className="mx-auto mt-5 h-px w-40 overflow-hidden bg-white/10">
              <div className="h-full w-1/3 animate-[loading_1.4s_ease-in-out_infinite] bg-bronze" />
            </div>
          </div>
        </div>
      )}

      {/* Title block, top left: a soft vignette keeps it legible over bright sky. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/45 to-transparent" />
      <header className="absolute left-4 top-4 max-w-sm sm:left-6 sm:top-5">
        <Link href="/" className="eyebrow inline-flex items-center gap-2 text-limestone-2/80 transition hover:text-bronze-2">
          <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
            <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          Discover Ethiopia
        </Link>
        <h1 className="mt-2 font-display text-4xl leading-none drop-shadow sm:text-5xl">{site.name}</h1>
        <p className="eyebrow mt-2 text-limestone-2/90 drop-shadow">{location}</p>
        {experience?.hotspots && (
          <div className="mt-4 w-44" aria-label={`Discovered ${discovered.size} of ${HOTSPOTS.length} features`}>
            <div className="flex items-baseline justify-between text-[11px] text-limestone-2/90">
              <span className="eyebrow">Discoveries</span>
              <span className="tabular-nums">
                {discovered.size} / {HOTSPOTS.length}
              </span>
            </div>
            <div className="mt-1.5 flex gap-0.5">
              {HOTSPOTS.map((h) => (
                <span key={h.id} className={`h-0.5 flex-1 transition-colors duration-500 ${discovered.has(h.id) ? "bg-bronze" : "bg-white/25"}`} />
              ))}
            </div>
          </div>
        )}
      </header>

      {focused && !openId && (
        <p
          className={`pointer-events-none absolute left-1/2 max-w-[90vw] -translate-x-1/2 rounded-full bg-basalt/85 px-4 py-2 text-xs shadow-lg ring-1 ring-white/10 backdrop-blur ${
            mode === "walk" && locked ? "top-[calc(50%+20px)]" : "top-6"
          }`}
        >
          <span className="font-medium text-limestone">{focused.title}</span>
          <span className="text-sand"> · {focused.teaser}</span>
          <span className="ml-2 text-bronze-2">Click to read</span>
        </p>
      )}

      {openId && <HotspotPanel key={openId} hotspot={HOTSPOTS.find((h) => h.id === openId)!} onClose={closePanel} />}

      {experience && mode === "orbit" && (
        <nav
          className="absolute inset-x-3 bottom-3 flex items-center gap-2 overflow-x-auto rounded-full bg-basalt/80 p-1.5 shadow-2xl ring-1 ring-white/10 backdrop-blur [scrollbar-width:none] sm:inset-x-auto sm:left-1/2 sm:w-max sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2"
          aria-label="Explore"
        >
          {experience.canWalk && (
            <button
              type="button"
              onClick={() => {
                experience.setMode("walk");
                experience.lockPointer();
              }}
              className="flex shrink-0 items-center gap-2 rounded-full bg-bronze px-4 py-2 text-xs font-semibold text-basalt transition hover:bg-bronze-2"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                <circle cx="9" cy="2.5" r="1.5" fill="currentColor" />
                <path d="M8.5 5.5L6 9l2.5 1.5L7 15M8.5 5.5l2 3 2.5.5M6 9l-2.5 1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Walk
            </button>
          )}
          <span aria-hidden className="h-5 w-px shrink-0 bg-white/15" />
          <span className="eyebrow hidden shrink-0 pl-1 text-sand lg:inline">Viewpoints</span>
          {Object.entries(site.views).map(([id, v]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => {
                setView(id);
                experience.setView(id);
              }}
              className={`shrink-0 rounded-full px-3 py-2 text-xs transition ${
                view === id ? "bg-limestone text-basalt" : "text-limestone-2 hover:bg-white/10 hover:text-limestone"
              }`}
            >
              {v.label}
            </button>
          ))}
          {experience.layers.map((layer) => {
            const shown = layerShown[layer.id] ?? layer.visible;
            return (
              <button
                key={layer.id}
                type="button"
                aria-pressed={shown}
                onClick={() => {
                  experience.setLayerVisible(layer.id, !shown);
                  setLayerShown((s) => ({ ...s, [layer.id]: !shown }));
                }}
                className={`shrink-0 rounded-full px-3 py-2 text-xs ring-1 transition ${
                  shown ? "bg-bronze/90 text-basalt ring-bronze" : "text-limestone-2 ring-white/20 hover:bg-white/10"
                }`}
              >
                {shown ? "Hide" : "Show"} {layer.label}
              </button>
            );
          })}
        </nav>
      )}

      {experience && mode === "walk" && (
        <>
          {locked ? (
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/85 shadow ring-1 ring-black/30" />
          ) : openId ? null : (
            <div className="pointer-events-none absolute inset-0 grid place-items-center p-6">
              <div className="max-w-xs rounded-2xl bg-basalt/85 p-5 text-center shadow-2xl ring-1 ring-white/10 backdrop-blur">
                <p className="font-display text-2xl">Click to look around</p>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-left text-xs text-limestone-2">
                  <dt><kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">W A S D</kbd></dt>
                  <dd>Walk (or arrow keys)</dd>
                  <dt><kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">Shift</kbd></dt>
                  <dd>Hold to walk faster</dd>
                  <dt><kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">Esc</kbd></dt>
                  <dd>Release the mouse</dd>
                </dl>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => experience.setMode("orbit")}
            className="absolute bottom-4 right-4 rounded-full bg-basalt/80 px-4 py-2 text-xs font-medium shadow-lg ring-1 ring-white/10 backdrop-blur transition hover:bg-basalt-3"
          >
            Exit walk
          </button>
        </>
      )}

      {error && (
        <div role="alert" className="absolute inset-0 grid place-items-center bg-basalt p-6 text-center">
          <div className="max-w-sm">
            <p className="font-display text-3xl">The 3D scene could not start</p>
            <p className="mt-2 text-sm text-sand">{error.message}</p>
            <p className="mt-4 text-sm text-limestone-2">
              This experience needs WebGL. Try an up-to-date browser with hardware acceleration enabled.
            </p>
            <Link href="/" className="mt-6 inline-block text-sm text-bronze-2 underline-offset-4 hover:underline">
              Back to Discover Ethiopia
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
