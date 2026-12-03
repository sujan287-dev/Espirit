"use client";

import Image from "next/image";
import { useRef } from "react";
import { live } from "@/lib/live";

type Props = { name: string; line: string; meta: string; image: string };

/**
 * Interactive card. Pointer: 3D tilt plus a soft light that follows the cursor; the image leans in and a
 * rose-gold rule draws across. Fine pointers only; touch and reduced-motion get a flat card.
 * One rAF per move, CSS-variable driven (the card's own transform is CSS; GSAP only moves its wrappers).
 * Placeholder meta ("[duration], [price]") is hidden by live() until real values arrive.
 */
export function HomeTreatmentCard({ name, line, meta: rawMeta, image }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const meta = live(rawMeta);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
      el.style.setProperty("--hx", `${x * 100}%`);
      el.style.setProperty("--hy", `${y * 100}%`);
    });
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className="hm-card flex flex-col">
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
