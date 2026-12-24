import type { Metadata } from "next";
import FasilidesCastleExplorer from "@/components/exploration/sites/FasilidesCastleExplorer";

export const metadata: Metadata = {
  title: "Fasilides Castle",
  description: "Explore a procedural 3D reconstruction of Fasilides Castle in the Fasil Ghebbi, Gondar, Ethiopia: its domed towers, battlements, timber balconies and the rooms of its three floors.",
};

export default function FasilidesCastlePage() {
  return <FasilidesCastleExplorer />;
}
