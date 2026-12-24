"use client";

import ExplorationClient from "@/components/exploration/ExplorationClient";
import { HOTSPOTS } from "@/features/heritage/bete-giyorgis/hotspots";
import { beteGiyorgis } from "@/features/heritage/bete-giyorgis/site";

/** Client entry for Bete Giyorgis: the site definition holds functions, so it is bound here, not in the server page. */
export default function BeteGiyorgisExplorer() {
  return <ExplorationClient site={beteGiyorgis} hotspots={HOTSPOTS} location="Lalibela, Ethiopia" />;
}
