import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { SplitFeature } from "@/components/sections/SplitFeature";
import { CloseCTA } from "@/components/sections/CloseCTA";
import { ABOUT, SEO } from "@/content/copy";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(SEO.about, "/about");

// "Who you will meet" is intentionally not built: copy.md marks it [PROOF NEEDED].
export default function AboutPage() {
  const { hero, work, place, close } = ABOUT;
  return (
    <main>
      <PageHero headline={hero.headline} subline={hero.subline} image="about-door" placeholder />
      <Section>
        <SplitFeature headline={work.headline} subline={work.subline} body={work.body} image="about-hands" ratio="4 / 3" />
      </Section>
      <Section tone="cherry">
        <SplitFeature headline={place.headline} subline={place.subline} body={place.body} image="about-place" ratio="16 / 10" flip placeholder />
      </Section>
      <CloseCTA headline={close.headline} subline={close.subline} image="rest-two-chairs" />
    </main>
  );
}
