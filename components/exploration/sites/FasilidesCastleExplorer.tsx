"use client";

import ExplorationClient from "@/components/exploration/ExplorationClient";
import { HOTSPOTS } from "@/features/heritage/fasilides-castle/hotspots";
import { fasilidesCastle } from "@/features/heritage/fasilides-castle/site";

/** Client entry for Fasilides Castle (see BeteGiyorgisExplorer). */
export default function FasilidesCastleExplorer() {
  return <ExplorationClient site={fasilidesCastle} hotspots={HOTSPOTS} location="Fasil Ghebbi, Gondar, Ethiopia" />;
}
