import { HeroContent } from "./HeroContent";
import { HeroMedia } from "./HeroMedia";
import { ScrollIndicator } from "./ScrollIndicator";

/**
 * Server-rendered shell over a full-bleed photograph (HeroMedia). GSAP lives in HomeMotion.
 * Desktop: 100svh (floor 540, so short laptop windows still fit), text left (560px) on the dark side of the room, the guest on the right.
 * Mobile: one screen (100svh, floor 600), a portrait still, text in the upper half, the guest beneath the buttons.
 * Short landscape (a phone held sideways): one screen, the landscape still, copy left.
 */
export function Hero() {
  return (
    <section id="hero" data-nav-tone="solid" aria-labelledby="hero-title" className="relative isolate h-svh min-h-[var(--esprit-hero-min)] overflow-hidden bg-esprit-obsidian short:min-h-0">
      <div data-reveal="background" aria-hidden className="hm-hero-bg absolute inset-0 -z-10" />
      <HeroMedia />
      <div className="relative mx-auto flex h-full max-w-[var(--esprit-content-max)] items-start px-[var(--esprit-page-padding)] pt-[calc(var(--esprit-nav-height)+56px)] md:items-center md:pt-[var(--esprit-nav-height)] short:items-center short:pt-[var(--esprit-nav-height)]">
        <HeroContent />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-40 bg-gradient-to-b from-transparent to-esprit-obsidian" />
      <ScrollIndicator />
    </section>
  );
}
