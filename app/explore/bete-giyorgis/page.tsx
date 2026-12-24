import type { Metadata } from "next";
import BeteGiyorgisExplorer from "@/components/exploration/sites/BeteGiyorgisExplorer";

export const metadata: Metadata = {
  title: "Bete Giyorgis",
  description: "Explore a procedural 3D reconstruction of the rock-hewn Church of St. George in Lalibela, Ethiopia.",
};

export default function BeteGiyorgisPage() {
  return <BeteGiyorgisExplorer />;
}
