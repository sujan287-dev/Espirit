"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

import { CTA, NAV as LINKS, ROUTES } from "@/content/copy";

export const BOOKING_HREF = ROUTES.book; // the Contact form is the booking action

export function Navigation() {
  const current = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [overPhoto, setOverPhoto] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [current]);

  // frosted after a little scroll; clear over photo bands ([data-nav-tone="photo"]). One rAF per scroll burst.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 40);
      const navBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const photo = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-tone="photo"]')).some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= navBottom && r.bottom >= navBottom;
      });
      setOverPhoto(photo);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [current]);

  return (
    <header
      data-reveal="nav"
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ease-esprit",
        open || (scrolled && !overPhoto)
          ? "border-esprit-line bg-[var(--esprit-glass-fill)] backdrop-blur-[12px]"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[var(--esprit-nav-height)] max-w-[var(--esprit-content-max)] items-center justify-between px-[var(--esprit-page-padding)]">
        <Link href="/" prefetch={false} className="font-display text-[26px] tracking-[0.06em] md:text-[30px]">
          Esprit
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-[38px] font-ui text-[clamp(11px,0.84vw,12px)] font-medium tracking-[0.06em]">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  prefetch={false}
                  aria-current={current === l.href ? "page" : undefined}
                  className="inline-flex min-h-11 items-center text-esprit-ivory/90 transition-colors duration-300 hover:text-esprit-ivory aria-[current=page]:text-esprit-ivory"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2.5 md:gap-3.5">
          <Button href={BOOKING_HREF} size="sm">{CTA}</Button>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="esprit-mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 flex-col items-end justify-center gap-1.5 rounded-[var(--esprit-radius-md)] border border-esprit-line px-2.5 md:hidden"
          >
            <span className={cn("h-px w-[18px] bg-esprit-ivory transition-transform duration-300", open && "translate-y-[3.5px] rotate-45")} />
            <span className={cn("h-px bg-esprit-ivory transition-all duration-300", open ? "w-[18px] -translate-y-[3.5px] -rotate-45" : "w-3")} />
          </button>
        </div>
      </div>

      {open && (
        <nav id="esprit-mobile-nav" aria-label="Mobile" className="border-t border-esprit-line px-[var(--esprit-page-padding)] pb-6 md:hidden">
          <ul className="flex flex-col font-ui text-sm font-medium">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} prefetch={false} onClick={() => setOpen(false)} className="block py-3.5 text-esprit-ivory/95">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
