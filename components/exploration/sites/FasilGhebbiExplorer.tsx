"use client";

import ExplorationClient from "@/components/exploration/ExplorationClient";
import { HOTSPOTS } from "@/features/heritage/fasil-ghebbi/hotspots";
import { fasilGhebbi } from "@/features/heritage/fasil-ghebbi/site";

/** Client entry for the Fasil Ghebbi enclosure (see BeteGiyorgisExplorer). */
export default function FasilGhebbiExplorer() {
  return <ExplorationClient site={fasilGhebbi} hotspots={HOTSPOTS} location="Gondar, Ethiopia" />;
}
