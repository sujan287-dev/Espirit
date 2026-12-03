import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { SplitFeature } from "@/components/sections/SplitFeature";
import { CloseCTA } from "@/components/sections/CloseCTA";
import { SERVICES } from "@/content/copy";

export const metadata: Metadata = pageMetadata("services");

export default function ServicesPage() {
  const { hero, items, close } = SERVICES;
  return (
    <main id="main">
      <PageHero headline={hero.headline} subline={hero.subline} image="services-hero" />

      {items.map((t, i) => (
        <Section key={t.headline} tone={i % 2 ? "cherry" : "obsidian"} className="py-[clamp(72px,8vw,128px)]">
          <SplitFeature
            headline={t.headline}
            subline={t.subline}
            body={t.body}
            meta={t.meta}
            image={t.image}
            ratio={t.image === "for-two" ? "4 / 3" : "4 / 5"}
            flip={i % 2 === 1}
          />
        </Section>
      ))}

      <CloseCTA headline={close.headline} subline={close.subline} body={close.body} />
    </main>
  );
}
