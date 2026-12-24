import type { Metadata } from "next";
import BeteMedhaneAlemExplorer from "@/components/exploration/sites/BeteMedhaneAlemExplorer";

export const metadata: Metadata = {
  title: "Bete Medhane Alem",
  description: "Explore a procedural 3D reconstruction of Bete Medhane Alem (Biete Medhane Alem), the House of the Saviour of the World, in Lalibela, Ethiopia: its colonnade of 34 pillars and its five-aisled interior.",
};

export default function BeteMedhaneAlemPage() {
  return <BeteMedhaneAlemExplorer />;
}
