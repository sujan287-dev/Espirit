import { HeroContent } from "./HeroContent";
import { HeroScene } from "./HeroScene";
import { ScrollIndicator } from "./ScrollIndicator";
import { HeroAnimation } from "@/components/animation/HeroAnimation";

/**
 * Server-rendered shell. Only HeroScene (WebGL) and HeroAnimation (GSAP) run on the client.
 * Desktop (md+): unchanged — 100svh, min 720, text left (560px), scene right (55%).
 * Mobile: one stable screen (100svh, not dvh — dvh changes when Safari's bars hide and
 * shifts the scroll scrub mid-gesture). Copy sits above a contained orb. The entrance
 * and the hero scroll scrub still run; they are not turned off.
 */
export function Hero() {
  return (
    <section
      id="hero"
      aria-label="Esprit"
      className="relative isolate flex h-svh flex-col overflow-hidden bg-esprit-obsidian max-md:min-h-0 max-md:landscape:flex-row max-md:landscape:items-stretch md:block md:min-h-[var(--esprit-hero-min)]"
    >
      <div data-reveal="background" aria-hidden className="absolute inset-0 -z-10 [background:var(--esprit-gradient-atmosphere)]" />
      <div className="relative z-[3] mx-auto flex w-full max-w-[var(--esprit-content-max)] shrink-0 items-start px-[var(--esprit-page-padding)] pt-[calc(var(--esprit-nav-height)+36px)] max-md:landscape:h-full max-md:landscape:min-w-0 max-md:landscape:flex-1 max-md:landscape:items-center max-md:landscape:pt-[var(--esprit-nav-height)] md:h-full md:items-center md:pt-[var(--esprit-nav-height)]">
        <HeroContent />
      </div>
      <div className="relative z-[1] min-h-0 w-full flex-1 overflow-hidden max-md:landscape:h-full max-md:landscape:w-[38%] max-md:landscape:flex-none md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[var(--esprit-hero-scene)] md:overflow-visible">
        <HeroScene />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-16 bg-gradient-to-b from-transparent to-esprit-obsidian md:h-40" />
      <ScrollIndicator />
      <HeroAnimation />
    </section>
  );
}
