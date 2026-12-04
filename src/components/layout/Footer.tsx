import Link from "next/link";
import { Container } from "./Container";
import { Button } from "@/components/ui/Button";
import { CTA, FOOTER, NAV, ROUTES, type ContactLine } from "@/content/copy";

export function ContactLines({ lines }: { lines: readonly ContactLine[] }) {
  return (
    <>
      {lines.map((l) => (
        <p key={l.text} className="m-0">
          {l.href ? (
            <a
              href={l.href}
              className="inline-block py-2 transition-colors duration-(--esprit-dur-base) ease-standard hover:text-esprit-ivory"
              {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {l.text}
            </a>
          ) : (
            l.text
          )}
        </p>
      ))}
    </>
  );
}

/**
 * One footer block, top to bottom:
 *  1. navigation in a single horizontal row, with the booking button at the end (tablet and desktop only)
 *  2. the wordmark set large and centred (the home link), letters rising once as the footer arrives
 *  3. a hairline, then contact details in a row and the closing line
 */
export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-esprit-line bg-[linear-gradient(180deg,var(--esprit-color-black-cherry),var(--esprit-color-lit-soft))]">
      <Container className="pb-10 pt-[clamp(48px,6vw,88px)]">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <nav aria-label="Footer">
            <ul className="m-0 flex list-none flex-wrap justify-center gap-x-[clamp(20px,3vw,40px)] gap-y-1 p-0 font-ui text-[13px] font-medium tracking-[0.04em]">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} prefetch={false} className="group relative inline-flex min-h-11 items-center text-esprit-ivory/90 transition-colors duration-(--esprit-dur-base) ease-standard hover:text-esprit-ivory">
                    {n.label}
                    <span aria-hidden className="absolute inset-x-0 bottom-2 h-px origin-left scale-x-0 bg-esprit-champagne transition-transform duration-(--esprit-dur-slow) ease-emphasized group-hover:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* phones: hidden; every page's closing section, just above the footer, already ends with this button */}
          <Button href={ROUTES.book} className="max-md:hidden">{CTA}</Button>
        </div>

        <div className="mt-[clamp(32px,5vw,72px)] flex justify-center">
          <Link href={ROUTES.home} prefetch={false} aria-label={`${FOOTER.wordmark}, home`} className="block">
            <span
              data-rise
              className="esprit-rise font-display text-[clamp(96px,24vw,380px)] leading-[0.9] tracking-[-0.03em] text-esprit-pearl/90"
            >
              {FOOTER.wordmark}
            </span>
          </Link>
        </div>

        <div data-rule className="esprit-divider mt-2" />
        <div className="mt-6 flex flex-col items-center gap-3 text-center md:flex-row md:justify-between md:text-left">
          <address className="flex flex-wrap items-center justify-center gap-x-6 not-italic text-[14px] leading-[1.7] text-esprit-muted md:justify-start">
            <ContactLines lines={FOOTER.lines} />
          </address>
          <p className="m-0 font-ui text-[12px] text-esprit-muted">{FOOTER.line}</p>
        </div>
      </Container>
    </footer>
  );
}
