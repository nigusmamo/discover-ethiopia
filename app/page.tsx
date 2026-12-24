import RevealObserver from "@/components/landing/RevealObserver";
import SiteHeader from "@/components/landing/SiteHeader";
import { FeaturedExperience, GondarSection, Hero, LalibelaSection, MissionSection, SiteFooter } from "@/components/landing/sections";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <FeaturedExperience />
        <LalibelaSection />
        <GondarSection />
        <MissionSection />
      </main>
      <SiteFooter />
      <RevealObserver />
    </>
  );
}
