import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { Heading } from "@/components/sections/Heading";
import { RevealImage } from "@/components/media/RevealImage";
import { BookingForm } from "@/components/contact/BookingForm";
import { ContactLines } from "@/components/layout/Footer";
import { CONTACT, SEO } from "@/content/copy";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(SEO.contact, "/contact");

export default function ContactPage() {
  const { hero, details, form, talk } = CONTACT;
  return (
    <main>
      {/* Typographic hero: the form below is the action */}
      <PageHero headline={hero.headline} subline={hero.subline} />

      {/* Details: type beside a welcome still of the arrival counter */}
      <Section className="pt-[clamp(32px,4vw,64px)]">
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 data-animate className="m-0 font-display text-[length:var(--esprit-fs-section)] font-normal leading-[1.02]">{details.headline}</h2>
            <p data-animate className="mt-5 font-display text-[clamp(20px,1.7vw,24px)] italic text-esprit-champagne">{details.subline}</p>
            <div data-animate className="mt-6 space-y-2 text-[clamp(15px,1.18vw,17px)] leading-[1.7] text-esprit-muted">
              <ContactLines lines={details.lines} />
            </div>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <RevealImage name="visit-arrive" ratio="4 / 3" />
          </div>
        </div>
      </Section>

      {/* The form */}
      <Section tone="cherry" id="book" className="scroll-mt-[var(--esprit-nav-height)]">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Heading headline={form.headline} subline={form.subline} body={form.body} />
          </div>
          <div data-animate className="md:col-span-7 md:col-start-6">
            <BookingForm />
          </div>
        </div>
      </Section>

      {/* Prefer to talk: small typographic block, not a second hero */}
      <Section className="py-[clamp(72px,8vw,120px)]">
        <Heading headline={talk.headline} subline={talk.subline} />
      </Section>
    </main>
  );
}
