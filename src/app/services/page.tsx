import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { SplitFeature } from "@/components/sections/SplitFeature";
import { CloseCTA } from "@/components/sections/CloseCTA";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Annotation } from "@/components/ui/Annotation";
import { SEO, SERVICES } from "@/content/copy";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(SEO.services, "/services");

export default function ServicesPage() {
  const { hero, items, close, editorNote } = SERVICES;
  return (
    <main>
      <PageHero headline={hero.headline} subline={hero.subline} image="services-hero">
        <div data-animate className="mt-8 max-w-[520px]">
          <Eyebrow>{hero.label}</Eyebrow>
          <p className="mt-2 text-[15px] leading-[1.8] text-esprit-muted">{hero.body}</p>
          <Annotation className="mt-6">{editorNote}</Annotation>
        </div>
      </PageHero>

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
