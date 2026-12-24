import type { HotspotAnchor } from "@/engine/interactions/HotspotManager";

/**
 * Content types shared by every heritage site's hotspots. `kind` tells the
 * visitor what sort of knowledge a statement is:
 *   documented     — stated by reference works
 *   tradition      — Ethiopian Orthodox / local tradition as told at the site
 *   interpretation — a symbolic or scholarly reading, not a recorded intention
 */
export type HotspotKind = "documented" | "tradition" | "interpretation";

export interface HotspotSource {
  label: string;
  url: string;
}

export interface HotspotContent extends HotspotAnchor {
  kind: HotspotKind;
  /** One line shown when the marker is focused. */
  teaser: string;
  /** Paragraphs for the information panel. */
  body: string[];
  sources: HotspotSource[];
}
