import { RevealImage } from "@/components/media/RevealImage";
import { live } from "@/lib/live";

type Props = { headline: string; subline: string; body: string; image: string | null; index: number };

/** One step of the visit. Text column with a hairline timeline; image (if any) alongside. */
export function StepItem({ headline, subline: rawSubline, body: rawBody, image, index }: Props) {
  const flip = index % 2 === 1;
  const subline = live(rawSubline);
  const body = live(rawBody);
  return (
    <li className="relative grid gap-8 py-[clamp(56px,7vw,104px)] md:grid-cols-12 md:gap-12">
      <div data-rule aria-hidden className="absolute inset-x-0 top-0 h-px origin-left bg-esprit-line" />
      <div className={`md:col-span-5 ${flip ? "md:order-2 md:col-start-8" : ""}`}>
        <h2 data-ink className="m-0 font-display text-[clamp(34px,3.6vw,52px)] font-normal leading-[1.04]">{headline}</h2>
        {subline && <p data-animate className="mt-4 font-display text-[clamp(20px,1.7vw,24px)] italic leading-[1.4] text-esprit-champagne">{subline}</p>}
        {body && <p data-animate className="mt-5 max-w-[480px] text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted">{body}</p>}
      </div>
      <div className={`md:col-span-6 ${flip ? "md:order-1 md:col-start-1" : "md:col-start-7"}`}>
        {image ? (
          <RevealImage name={image} ratio="4 / 3" />
        ) : (
          // Step 1 is typographic by direction: no mock calendar, no invented dates
          <div data-animate aria-hidden className="esprit-glass hidden aspect-[4/3] items-center justify-center md:flex">
            <span className="font-display text-[clamp(120px,14vw,200px)] italic leading-none text-esprit-champagne/70">1</span>
          </div>
        )}
      </div>
    </li>
  );
}
