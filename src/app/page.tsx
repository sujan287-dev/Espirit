import { Hero } from "@/components/hero/Hero";
import { Section } from "@/components/sections/Section";
import { SplitFeature } from "@/components/sections/SplitFeature";
import { Heading } from "@/components/sections/Heading";
import { TreatmentCard } from "@/components/sections/TreatmentCard";
import { VisitSequence } from "@/components/sections/VisitSequence";
import { CloseCTA } from "@/components/sections/CloseCTA";
import { TextLink } from "@/components/ui/TextLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Annotation } from "@/components/ui/Annotation";
import { HOME, LINK_SERVICES, LINK_VISIT, ROUTES } from "@/content/copy";

export default function HomePage() {
  const { room, treatments, visit, close } = HOME;
  return (
    <main>
      <Hero />

      {/* 2. The room */}
      <Section>
        <SplitFeature headline={room.headline} subline={room.subline} body={room.body} image="home-room" ratio="16 / 11" />
      </Section>

      {/* 3. Selected treatments */}
      <Section tone="cherry">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Heading headline={treatments.headline} subline={treatments.subline} />
          <div data-animate className="max-w-[360px]">
            <Eyebrow>{treatments.label}</Eyebrow>
            <Annotation className="mt-3">{treatments.note}</Annotation>
          </div>
        </div>
        <ul className="mt-14 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {treatments.items.map((t) => (
            <li key={t.name} data-animate className="h-full">
              <TreatmentCard {...t} />
            </li>
          ))}
        </ul>
        <div data-animate className="mt-12">
          <TextLink href={ROUTES.services}>{LINK_SERVICES}</TextLink>
        </div>
      </Section>

      {/* 4. The visit */}
      <Section>
        <div className="grid items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Heading headline={visit.headline} subline={visit.subline} body={visit.body} />
            <div data-animate className="mt-10">
              <TextLink href={ROUTES.visit}>{LINK_VISIT}</TextLink>
            </div>
          </div>
          <div className="md:col-span-7">
            <VisitSequence />
          </div>
        </div>
      </Section>

      {/* 5. Close */}
      <CloseCTA headline={close.headline} subline={close.subline} image="home-close" />
    </main>
  );
}
