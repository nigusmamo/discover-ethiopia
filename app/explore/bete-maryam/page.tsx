import type { Metadata } from "next";
import BeteMaryamExplorer from "@/components/exploration/sites/BeteMaryamExplorer";

export const metadata: Metadata = {
  title: "Bete Maryam",
  description: "Explore a procedural 3D reconstruction of Bete Maryam (Biete Maryam), the House of Mary, in Lalibela, Ethiopia: its porches, carved windows and painted interior.",
};

export default function BeteMaryamPage() {
  return <BeteMaryamExplorer />;
}
