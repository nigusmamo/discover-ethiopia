import type { Metadata } from "next";
import FasilGhebbiExplorer from "@/components/exploration/sites/FasilGhebbiExplorer";

export const metadata: Metadata = {
  title: "Fasil Ghebbi",
  description: "Explore a procedural 3D reconstruction of the Fasil Ghebbi, the walled royal enclosure of Gondar, Ethiopia: Fasilides' castle, the palaces of Iyasu I, Bakaffa and Mentewab, the library and chancellery of Yohannes I, its churches, walls and gates.",
};

export default function FasilGhebbiPage() {
  return <FasilGhebbiExplorer />;
}
