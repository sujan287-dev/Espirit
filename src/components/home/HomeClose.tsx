import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { CTA, ROUTES } from "@/content/copy";
import { live } from "@/lib/live";

type Props = { headline: string; subline: string };

/** Closing call to action. The photograph opens from an inset frame to full bleed as the section arrives. */
export function HomeClose({ headline, subline: rawSubline }: Props) {
  const subline = live(rawSubline);
  return (
    <section data-hm="close" data-nav-tone="photo" className="relative isolate overflow-hidden bg-esprit-obsidian py-[clamp(120px,14vw,220px)]">
      <div data-hm="close-media" aria-hidden className="absolute inset-0 -z-10">
        <div data-hm="close-bg" className="absolute inset-[-8%_0]">
          <Image src="/images/b/home-close.webp" alt="" fill sizes="100vw" className="object-cover object-right" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,13,18,0.84)_0%,rgba(53,21,34,0.58)_40%,rgba(53,21,34,0.12)_74%,rgba(53,21,34,0)_100%)] max-md:bg-[rgba(53,21,34,0.6)]" />
      </div>
      <Container>
        <div className="max-w-[720px]">
          <h2 data-hm="words" className="m-0 font-display text-[clamp(54px,7.2vw,104px)] font-normal leading-[0.96] tracking-[-0.03em] text-esprit-ivory">
            {headline}
          </h2>
          {subline && <p data-hm="fade" className="mt-7 max-w-[480px] text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted">{subline}</p>}
          <div data-hm="fade" className="mt-10">
            <Magnetic>
              <Button href={ROUTES.book}>{CTA}</Button>
            </Magnetic>
          </div>
        </div>
      </Container>
    </section>
  );
}
