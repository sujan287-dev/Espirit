"use client";

import Image from "next/image";
import { live } from "@/lib/live";
import { usePointerEffect } from "@/motion/usePointerEffect";

type Props = { name: string; line: string; meta: string; image: string };

/**
 * Interactive card. With a mouse: the card tilts toward the cursor on a subtle spring (Motion, motion/pointer.ts;
 * interruptible, so a fast sweep never queues up) and a soft light follows the pointer. On hover the image leans in
 * and a champagne rule draws across (CSS, on their own elements). Touch, pen and reduced motion get a flat card.
 * GSAP only moves this card's wrappers (stagger in, drift); it never touches this element.
 * Placeholder meta ("[duration], [price]") is hidden by live() until real values arrive.
 */
export function HomeTreatmentCard({ name, line, meta: rawMeta, image }: Props) {
  const ref = usePointerEffect<HTMLDivElement>((fx, el) => fx.tilt(el));
  const meta = live(rawMeta);

  return (
    <div ref={ref} className="hm-card flex flex-col">
      <div aria-hidden className="hm-card-glare" />
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/5]">
        <div data-hm="card-img" className="absolute inset-0">
          <div className="hm-card-img absolute inset-0">
            <Image src={`/images/b/${image}.webp`} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(53,21,34,0)_58%,rgba(53,21,34,0.7))]" />
      </div>
      <div className="relative flex flex-1 flex-col p-6">
        <h3 className="m-0 font-display text-[clamp(28px,2.4vw,34px)] font-normal leading-[1.05] text-esprit-ivory">{name}</h3>
        <p className="mt-3 text-[15px] leading-[1.7] text-esprit-muted">{line}</p>
        <div className="hm-card-rule mt-auto" />
        {meta && <p className="mt-4 font-ui text-[12px] font-medium tracking-[0.08em] text-esprit-champagne">{meta}</p>}
      </div>
    </div>
  );
}
