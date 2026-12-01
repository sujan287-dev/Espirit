import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { Heading } from "@/components/sections/Heading";
import { RevealImage } from "@/components/media/RevealImage";
import { BookingForm } from "@/components/contact/BookingForm";
import { CONTACT, SEO } from "@/content/copy";

export const metadata: Metadata = SEO.contact;

export default function ContactPage() {
  const { hero, details, form, talk } = CONTACT;
  return (
    <main>
      {/* Typographic hero: the form below is the action */}
      <PageHero headline={hero.headline} subline={hero.subline} />

      {/* Details: type beside a still of the door, and a de-styled map pin at [address] */}
      <Section className="pt-[clamp(32px,4vw,64px)]">
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 data-animate className="m-0 font-display text-[length:var(--esprit-fs-section)] font-normal leading-[1.02]">{details.headline}</h2>
            <p data-animate className="mt-5 font-display text-[clamp(20px,1.7vw,24px)] italic text-esprit-champagne">{details.subline}</p>
            <div data-animate className="mt-6 space-y-2 text-[clamp(15px,1.18vw,17px)] leading-[1.7] text-esprit-muted">
              {details.lines.map((l) => <p key={l} className="m-0">{l}</p>)}
            </div>
            <div data-animate aria-hidden className="esprit-glass relative mt-10 h-[180px] overflow-hidden">
              {/* de-styled map placeholder: hairline grid + pin; replace with a real map once the address exists */}
              <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(var(--esprit-line)_1px,transparent_1px),linear-gradient(90deg,var(--esprit-line)_1px,transparent_1px)] [background-size:36px_36px]" />
              <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3">
                <span className="block h-3 w-3 rounded-full bg-esprit-champagne shadow-[0_0_0_6px_rgba(193,139,114,0.2),0_0_24px_rgba(193,139,114,0.6)]" />
                <span className="font-ui text-[11px] tracking-[0.08em] text-esprit-ivory/80">{details.subline}</span>
              </div>
            </div>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <RevealImage name="about-door" ratio="3 / 4" placeholder />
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
