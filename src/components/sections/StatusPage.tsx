import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { CTA, NAV, ROUTES } from "@/content/copy";

/**
 * Shared shell for the 404 and error pages. copy.md has no copy for either, so they use only existing strings
 * (navigation and the CTA) around a large display word. LAUNCH.md lists the headlines to request.
 */
export function StatusPage({ title }: { title: string }) {
  return (
    <main id="main" className="relative isolate flex min-h-[86svh] items-end overflow-hidden pb-[clamp(64px,9vw,128px)] pt-[calc(var(--esprit-nav-height)+64px)]">
      <div aria-hidden className="hm-hero-bg absolute inset-0 -z-10" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-esprit-obsidian" />
      <Container>
        <h1 className="m-0 font-display text-[clamp(120px,18vw,260px)] font-normal italic leading-[0.85] text-esprit-champagne">{title}</h1>
        <nav aria-label="Pages" className="mt-10">
          <ul className="m-0 flex list-none flex-wrap gap-x-8 gap-y-1 p-0 font-ui text-[13px] font-medium tracking-[0.04em]">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} prefetch={false} className="inline-flex min-h-11 items-center text-esprit-ivory/80 transition-colors duration-(--esprit-dur-base) ease-standard hover:text-esprit-ivory">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8">
          <Button href={ROUTES.book}>{CTA}</Button>
        </div>
      </Container>
    </main>
  );
}
