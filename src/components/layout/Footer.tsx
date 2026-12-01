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
              className="transition-colors duration-300 hover:text-esprit-ivory"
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

export function Footer() {
  return (
    <footer className="relative border-t border-esprit-line bg-[linear-gradient(180deg,#160D12,#1d1017)]">
      <Container className="py-[clamp(64px,8vw,112px)]">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href={ROUTES.home} prefetch={false} className="font-display text-[44px] leading-none tracking-[0.04em]">
              {FOOTER.wordmark}
            </Link>
            <address className="mt-8 space-y-2 not-italic text-[15px] leading-[1.7] text-esprit-muted">
              <ContactLines lines={FOOTER.lines} />
            </address>
          </div>
          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <ul className="m-0 list-none space-y-3 p-0 font-ui text-[13px] font-medium tracking-[0.04em]">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} prefetch={false} className="text-esprit-ivory/75 transition-colors duration-300 hover:text-esprit-ivory">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3 md:col-start-10 md:justify-self-end">
            <Button href={ROUTES.book}>{CTA}</Button>
          </div>
        </div>
        <div className="esprit-divider mt-16" />
        <p className="mt-6 font-ui text-[12px] text-esprit-muted">{FOOTER.line}</p>
      </Container>
    </footer>
  );
}
