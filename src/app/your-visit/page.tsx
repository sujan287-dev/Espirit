import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { Heading } from "@/components/sections/Heading";
import { StepItem } from "@/components/sections/StepItem";
import { CloseCTA } from "@/components/sections/CloseCTA";
import { VISIT } from "@/content/copy";
import { liveList } from "@/lib/live";

export const metadata: Metadata = pageMetadata("visit");

export default function VisitPage() {
  const { hero, steps, notes, close } = VISIT;
  return (
    <main id="main">
      <PageHero headline={hero.headline} subline={hero.subline} image="visit-path" />

      <Section className="pt-[clamp(48px,6vw,96px)]">
        <ol className="m-0 list-none p-0">
          {steps.map((s, i) => (
            <StepItem key={s.headline} {...s} index={i} />
          ))}
        </ol>
      </Section>

      <Section tone="cherry" id="notes">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Heading headline={notes.headline} subline={notes.subline} />
          </div>
          <ul data-animate className="esprit-glass m-0 list-none space-y-0 p-[clamp(24px,3.5vw,48px)] md:col-span-7 md:col-start-6">
            {liveList(notes.items).map((n) => {
              const [term, ...rest] = n.split(": ");
              return (
                <li key={n} className="border-b border-esprit-line py-5 text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted first:pt-0 last:border-0 last:pb-0">
                  <span className="font-ui text-[12px] font-medium uppercase tracking-[0.12em] text-esprit-ivory">{term}:</span>{" "}
                  {rest.join(": ")}
                </li>
              );
            })}
          </ul>
        </div>
      </Section>

      <CloseCTA headline={close.headline} subline={close.subline} />
    </main>
  );
}
