import { HeroContent } from "./HeroContent";
import { HeroScene } from "./HeroScene";
import { ScrollIndicator } from "./ScrollIndicator";
import { HeroAnimation } from "@/components/animation/HeroAnimation";

/**
 * Server-rendered shell. Only HeroScene (WebGL) and HeroAnimation (GSAP) run on the client.
 * Desktop: 100svh, min 720, text left (560px), scene right (55%).
 * Mobile: min 760, text in the upper half, orb beneath and partly behind the copy.
 */
export function Hero() {
  return (
    <section id="hero" aria-label="Esprit" className="relative isolate h-svh min-h-[var(--esprit-hero-min)] overflow-hidden bg-esprit-obsidian">
      <div data-reveal="background" aria-hidden className="absolute inset-0 -z-10 [background:var(--esprit-gradient-atmosphere)]" />
      <HeroScene />
      <div className="relative mx-auto flex h-full max-w-[var(--esprit-content-max)] items-start px-[var(--esprit-page-padding)] pt-[calc(var(--esprit-nav-height)+56px)] md:items-center md:pt-[var(--esprit-nav-height)]">
        <HeroContent />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-40 bg-gradient-to-b from-transparent to-esprit-obsidian" />
      <ScrollIndicator />
      <HeroAnimation />
    </section>
  );
}
