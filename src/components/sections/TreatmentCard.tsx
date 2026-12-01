import Image from "next/image";
import { TiltCard } from "./TiltCard";

type Props = { name: string; line: string; meta: string; image: string };

export function TreatmentCard({ name, line, meta, image }: Props) {
  return (
    <TiltCard className="flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/5]">
        <Image src={`/images/b/${image}.webp`} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-1200 ease-esprit group-hover:scale-[1.04]" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,13,18,0)_50%,rgba(53,21,34,0.85))]" />
      </div>
      <div className="relative flex flex-1 flex-col p-6">
        <h3 className="m-0 font-display text-[clamp(28px,2.4vw,34px)] font-normal leading-[1.05]">{name}</h3>
        <p className="mt-3 text-[15px] leading-[1.7] text-esprit-muted">{line}</p>
        <div className="esprit-divider mt-auto pt-6" />
        <p className="mt-4 font-ui text-[12px] font-medium tracking-[0.08em] text-esprit-champagne">{meta}</p>
      </div>
    </TiltCard>
  );
}
