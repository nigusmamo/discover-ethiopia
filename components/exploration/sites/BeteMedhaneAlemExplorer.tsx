"use client";

import ExplorationClient from "@/components/exploration/ExplorationClient";
import { HOTSPOTS } from "@/features/heritage/bete-medhanialem/hotspots";
import { beteMedhaneAlem } from "@/features/heritage/bete-medhanialem/site";

/** Client entry for Bete Medhane Alem (see BeteGiyorgisExplorer). */
export default function BeteMedhaneAlemExplorer() {
  return <ExplorationClient site={beteMedhaneAlem} hotspots={HOTSPOTS} location="Lalibela, Ethiopia" />;
}
