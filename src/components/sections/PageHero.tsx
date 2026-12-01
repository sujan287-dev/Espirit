import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { PlaceholderTag } from "@/components/ui/Annotation";
import { cn } from "@/lib/cn";

type Props = {
  headline: string;
  subline?: string;
  children?: React.ReactNode; // extra copy (labels, notes) under the subline
  image?: string;
  placeholder?: boolean;
};

/**
 * Inner-page hero: one still, headline left, a slow light drift (CSS, 14s) as the only motion.
 * Without an image it is a typographic hero on the burgundy atmosphere.
 */
export function PageHero({ headline, subline, children, image, placeholder }: Props) {
  return (
    <section className="relative isolate flex min-h-[max(640px,82svh)] items-end overflow-hidden bg-esprit-obsidian pb-[clamp(64px,9vw,128px)] pt-[calc(var(--esprit-nav-height)+64px)]">
      {image ? (
        <div aria-hidden className="absolute inset-0 -z-10">
          <Image src={`/images/b/${image}.webp`} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,13,18,0.92)_0%,rgba(22,13,18,0.6)_45%,rgba(22,13,18,0.15)_100%)] max-md:bg-[linear-gradient(180deg,rgba(22,13,18,0.35)_0%,rgba(22,13,18,0.7)_55%,rgba(22,13,18,0.95)_100%)]" />
          <div className="esprit-light-drift absolute inset-0 bg-[radial-gradient(60%_60%_at_70%_40%,rgba(193,139,114,0.16),transparent_70%)]" />
          {placeholder && <PlaceholderTag className="left-auto right-[var(--esprit-page-padding)] top-[calc(var(--esprit-nav-height)+16px)]" />}
        </div>
      ) : (
        <div aria-hidden className="absolute inset-0 -z-10 [background:var(--esprit-gradient-atmosphere)]" />
      )}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-esprit-obsidian" />
      <Container>
        <div className={cn("max-w-[760px]")}>
          <h1 data-animate className="m-0 font-display text-[clamp(54px,7.2vw,104px)] font-normal leading-[0.96] tracking-[-0.03em]">
            {headline}
          </h1>
          {subline && (
            <p data-animate className="mt-6 max-w-[520px] text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted">
              {subline}
            </p>
          )}
          {children}
        </div>
      </Container>
    </section>
  );
}
