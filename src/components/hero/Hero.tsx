import { HeroContent } from "./HeroContent";
import { HeroScene } from "./HeroScene";
import { ScrollIndicator } from "./ScrollIndicator";

/**
 * Server-rendered shell; HeroScene (WebGL) is the only client piece here. GSAP lives in HomeMotion.
 * Desktop: 100svh, min 720, text left (560px), scene right (55%).
 * Mobile: one screen (100svh, floor 600), text in the upper half, the orb sized to the space beneath the buttons.
 * Short landscape (a phone held sideways): one screen, copy left, orb right.
 */
export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="relative isolate h-svh min-h-[var(--esprit-hero-min)] overflow-hidden bg-esprit-obsidian short:min-h-0">
      <div data-reveal="background" aria-hidden className="hm-hero-bg absolute inset-0 -z-10" />
      <div data-hm="hero-glow" aria-hidden className="hm-hero-glow pointer-events-none absolute -z-10 right-[8%] top-[12%] h-[70%] w-[48%] opacity-80 max-md:right-[-10%] max-md:top-[30%] max-md:h-[50%] max-md:w-[90%]" />
      <HeroScene />
      <div className="relative mx-auto flex h-full max-w-[var(--esprit-content-max)] items-start px-[var(--esprit-page-padding)] pt-[calc(var(--esprit-nav-height)+56px)] md:items-center md:pt-[var(--esprit-nav-height)] short:items-center short:pt-[var(--esprit-nav-height)]">
        <HeroContent />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-40 bg-gradient-to-b from-transparent to-esprit-obsidian" />
      <ScrollIndicator />
    </section>
  );
}
