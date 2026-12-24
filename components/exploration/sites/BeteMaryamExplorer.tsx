"use client";

import ExplorationClient from "@/components/exploration/ExplorationClient";
import { HOTSPOTS } from "@/features/heritage/bete-maryam/hotspots";
import { beteMaryam } from "@/features/heritage/bete-maryam/site";

/** Client entry for Bete Maryam (see BeteGiyorgisExplorer). */
export default function BeteMaryamExplorer() {
  return <ExplorationClient site={beteMaryam} hotspots={HOTSPOTS} location="Lalibela, Ethiopia" />;
}
