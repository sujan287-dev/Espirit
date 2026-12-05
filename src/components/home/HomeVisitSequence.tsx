import Image from "next/image";

const FRAMES = ["home-visit-arrive", "home-robe", "home-visit-treatment", "home-visit-rest"] as const;

/**
 * "A short, silent sequence … slow cuts. No type on the film."
 * Four stills. Desktop: HomeMotion pins the section and scrubs the cuts with scroll (each still wipes up over
 * the last). Phones: the same scrub, unpinned, as the card crosses the screen. Without JavaScript: the 16s CSS
 * crossfade. Reduced motion: first still only. The hairline and dots are decorative.
 */
export function HomeVisitSequence() {
  return (
    <div data-hm="visit-stage">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] border border-esprit-line bg-esprit-cherry shadow-[var(--esprit-shadow-deep)] md:max-h-[64svh] md:w-full">
        {FRAMES.map((f, i) => (
          <div key={f} data-hm="visit-frame" className="esprit-seq-frame absolute inset-0" style={{ animationDelay: `${i * 4 - 1}s` }}>
            <div data-hm="visit-frame-inner" className="absolute inset-0">
              <Image src={`/images/b/${f}.webp`} alt="" fill sizes="(min-width: 768px) 55vw, 100vw" className="object-cover" />
            </div>
          </div>
        ))}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(53,21,34,0)_66%,rgba(53,21,34,0.35))]" />
      </div>
      <div aria-hidden className="mt-6 flex items-center gap-4">
        <div className="relative h-px flex-1 bg-esprit-line">
          <div data-hm="visit-progress" className="absolute inset-0 origin-left bg-esprit-champagne" style={{ transform: "scaleX(0.25)" }} />
        </div>
        <div className="flex gap-2">
          {FRAMES.map((f) => (
            <span key={f} data-hm="visit-dot" className="block h-1.5 w-1.5 rounded-full bg-esprit-champagne opacity-30" />
          ))}
        </div>
      </div>
    </div>
  );
}
