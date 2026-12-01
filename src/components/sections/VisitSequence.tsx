import Image from "next/image";

const FRAMES = ["about-door", "robe", "visit-arrive", "visit-rest"] as const;

/**
 * "A short, silent sequence … slow cuts. No type on the film."
 * Four stills crossfade on a 16s CSS loop (opacity only). Reduced motion: first still only.
 */
export function VisitSequence() {
  return (
    <div data-mask className="relative aspect-[4/3] overflow-hidden rounded-[var(--esprit-radius-lg)] border border-esprit-line bg-esprit-cherry shadow-[var(--esprit-shadow-deep)]">
      {FRAMES.map((f, i) => (
        <div key={f} className="esprit-seq-frame absolute inset-0" style={{ animationDelay: `${i * 4 - 1}s` }}>
          <Image src={`/images/b/${f}.webp`} alt="" fill sizes="(min-width: 768px) 55vw, 100vw" className="object-cover" />
        </div>
      ))}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,13,18,0)_60%,rgba(22,13,18,0.5))]" />
    </div>
  );
}
