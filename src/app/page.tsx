import { Hero } from "@/components/hero/Hero";
import { HomeMotion } from "@/components/home/HomeMotion";
import { HomeRoom } from "@/components/home/HomeRoom";
import { HomeTreatmentCard } from "@/components/home/HomeTreatmentCard";
import { HomeVisitSequence } from "@/components/home/HomeVisitSequence";
import { HomeClose } from "@/components/home/HomeClose";
import { HmHeading } from "@/components/home/HmHeading";
import { Container } from "@/components/layout/Container";
import { TextLink } from "@/components/ui/TextLink";
import { HOME, LINK_SERVICES, LINK_VISIT, ROUTES } from "@/content/copy";

export default function HomePage() {
  const { room, treatments, visit, close } = HOME;
  return (
    <main id="main">
      <Hero />

      {/* 2. The room */}
      <HomeRoom headline={room.headline} subline={room.subline} body={room.body} />

      {/* 3. Selected treatments */}
      <section data-hm="treatments" className="esprit-warm relative py-[var(--esprit-section-pad)]">
        <Container>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <HmHeading headline={treatments.headline} subline={treatments.subline} />
          </div>
          <ul data-hm="cards" className="mt-14 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {treatments.items.map((t) => (
              <li key={t.name} data-hm="card" className="h-full [perspective:1200px]">
                <div data-hm="card-drift" className="h-full">
                  <HomeTreatmentCard {...t} />
                </div>
              </li>
            ))}
          </ul>
          <div data-hm="fade" className="mt-12">
            <TextLink href={ROUTES.services}>{LINK_SERVICES}</TextLink>
          </div>
        </Container>
      </section>

      {/* 4. The visit */}
      <section data-hm="visit" className="esprit-lit relative flex min-h-svh items-center py-[clamp(72px,9vh,128px)]">
        <Container>
          <div className="grid items-center gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <HmHeading headline={visit.headline} subline={visit.subline} body={visit.body} />
              <div data-hm="fade" className="mt-10">
                <TextLink href={ROUTES.visit}>{LINK_VISIT}</TextLink>
              </div>
            </div>
            <div className="md:col-span-7">
              <HomeVisitSequence />
            </div>
          </div>
        </Container>
      </section>

      {/* 5. Close */}
      <HomeClose headline={close.headline} subline={close.subline} />

      <HomeMotion />
    </main>
  );
}
