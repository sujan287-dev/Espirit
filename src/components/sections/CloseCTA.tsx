import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { CTA, ROUTES } from "@/content/copy";
import { live } from "@/lib/live";

type Props = { headline: string; subline: string; body?: string; image?: string };

/** Closing call to action: large type, wide margins, optional still in later light. */
export function CloseCTA({ headline, subline: rawSubline, body: rawBody, image }: Props) {
  const subline = live(rawSubline);
  const body = live(rawBody);
  return (
    <section data-nav-tone={image ? "photo" : undefined} className="relative isolate overflow-hidden bg-esprit-obsidian py-[clamp(120px,14vw,220px)]">
      {image ? (
        <div aria-hidden className="absolute inset-0 -z-10">
          <div data-parallax className="absolute inset-[-10%_0]">
            <Image src={`/images/b/${image}.webp`} alt="" fill sizes="100vw" className="object-cover object-right" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,13,18,0.97)_0%,rgba(22,13,18,0.85)_42%,rgba(22,13,18,0.35)_75%,rgba(22,13,18,0.2)_100%)] max-md:bg-[rgba(22,13,18,0.72)]" />
        </div>
      ) : (
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_80%_50%,rgba(118,45,67,0.45),transparent_70%),linear-gradient(180deg,#160D12,#351522_50%,#160D12)]" />
      )}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-esprit-obsidian to-transparent" />
      <Container>
        <div className="max-w-[720px]">
          <h2 data-ink className="m-0 font-display text-[clamp(54px,7.2vw,104px)] font-normal leading-[0.96] tracking-[-0.03em]">
            {headline}
          </h2>
          {subline && <p data-animate className="mt-7 max-w-[480px] text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted">{subline}</p>}
          {body && <p data-animate className="mt-4 max-w-[480px] text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted">{body}</p>}
          <div data-animate className="mt-10">
            <Button href={ROUTES.book}>{CTA}</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
