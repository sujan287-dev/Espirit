"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { offset } from "@/motion/tokens";
import { glide, hide, show, startHidden } from "@/motion/ui";

import { CTA, NAV as LINKS, ROUTES } from "@/content/copy";

export const BOOKING_HREF = ROUTES.book; // the Contact form is the booking action

/**
 * Site header. Motion (motion/ui.ts) owns two things here:
 *  - the champagne indicator under the current page, which glides from the old link to the new one on navigation
 *    (a FLIP move on one element, transform only), so the eye follows where you went
 *  - the mobile menu entering and leaving (opacity and a small drop; it stays mounted until its exit has played)
 * Colours and the frosted fill are CSS transitions. The header's own fade-in on Home belongs to HomeMotion (GSAP).
 * Keyboard: Escape closes the menu and returns focus to the button that opened it.
 */
export function Navigation() {
  const current = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState<string | null>(null); // data-nav-tone of the band under the nav
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // the menu panel is in the DOM (also while it plays its exit)
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const entering = useRef(false);
  const list = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  useEffect(() => setOpen(false), [current]);

  // mobile menu: enter when opened, exit when closed, then leave the DOM. Re-opening mid-exit turns it around.
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (open) {
      if (!entering.current) startHidden(el, -offset.sm); // first frame of a fresh open, before paint
      entering.current = true;
      const anim = show(el);
      return () => anim.stop();
    }
    let interrupted = false;
    const anim = hide(el, { y: -offset.sm });
    anim.then(() => {
      if (interrupted) return;
      entering.current = false;
      setMounted(false);
    });
    return () => {
      interrupted = true;
      anim.stop();
    };
  }, [open, mounted]);

  // Escape closes the menu and hands focus back to the button that opened it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // current-page indicator: one hairline, moved and sized with transform to sit under the active link
  useLayoutEffect(() => {
    const ul = list.current;
    const line = bar.current;
    if (!ul || !line) return;
    const place = (animated: boolean) => {
      const active = ul.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!active || !active.offsetWidth) {
        line.style.opacity = "0";
        placed.current = false;
        return;
      }
      const transform = `translateX(${active.offsetLeft}px) scaleX(${active.offsetWidth})`;
      if (animated && placed.current) glide(line, transform);
      else Object.assign(line.style, { transform, opacity: "1" });
      placed.current = true;
    };
    place(true);
    const ro = new ResizeObserver(() => place(false)); // fonts loading, breakpoint changes
    ro.observe(ul);
    return () => ro.disconnect();
  }, [current]);

  // Frosted after a little scroll; clear over photo bands ([data-nav-tone="photo"]); a plain dark fill over the
  // moving hero photo ([data-nav-tone="solid"]), where a live blur would be redrawn every frame. One rAF per burst.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 40);
      const navBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const band = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-tone]")).find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= navBottom && r.bottom >= navBottom;
      });
      setTone(band?.dataset.navTone ?? null);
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

  const onToggle = () => {
    if (open) return setOpen(false);
    setMounted(true);
    setOpen(true);
  };

  return (
    <header
      data-reveal="nav"
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-(--esprit-dur-base) ease-standard",
        open || (scrolled && tone === null)
          ? "border-esprit-line bg-[var(--esprit-glass-fill)] backdrop-blur-[12px]"
          : scrolled && tone === "solid"
            ? "border-esprit-line bg-esprit-obsidian"
            : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[var(--esprit-nav-height)] max-w-[var(--esprit-content-max)] items-center justify-between px-[var(--esprit-page-padding)]">
        <Link href="/" prefetch={false} className="font-display text-[26px] tracking-[0.06em] md:text-[30px]">
          Esprit
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul ref={list} className="relative m-0 flex list-none gap-[38px] p-0 font-ui text-[clamp(11px,0.84vw,12px)] font-medium tracking-[0.06em]">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  prefetch={false}
                  aria-current={current === l.href ? "page" : undefined}
                  className="inline-flex min-h-11 items-center text-esprit-ivory/80 transition-colors duration-(--esprit-dur-base) ease-standard hover:text-esprit-ivory aria-[current=page]:text-esprit-ivory"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li aria-hidden className="pointer-events-none absolute bottom-2 left-0 m-0 h-px w-px list-none">
              <span ref={bar} className="block h-px w-px origin-left bg-esprit-champagne opacity-0" />
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-2.5 md:gap-3.5">
          {/* phones: hidden; the hero, the closing sections and Contact in the menu already lead to booking */}
          <Button href={BOOKING_HREF} size="sm" className="max-md:hidden">{CTA}</Button>
          <button
            ref={toggle}
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="esprit-mobile-nav"
            onClick={onToggle}
            className="flex h-11 w-11 flex-col items-end justify-center gap-1.5 rounded-[var(--esprit-radius-md)] border border-esprit-line px-2.5 md:hidden"
          >
            <span className={cn("h-px w-[18px] bg-esprit-ivory transition-transform duration-(--esprit-dur-base) ease-standard", open && "translate-y-[3.5px] rotate-45")} />
            <span className={cn("h-px bg-esprit-ivory transition-all duration-(--esprit-dur-base) ease-standard", open ? "w-[18px] -translate-y-[3.5px] -rotate-45" : "w-3")} />
          </button>
        </div>
      </div>

      {mounted && (
        <nav ref={panel} id="esprit-mobile-nav" aria-label="Mobile" className="border-t border-esprit-line px-[var(--esprit-page-padding)] pb-6 md:hidden">
          <ul className="m-0 flex list-none flex-col p-0 font-ui text-sm font-medium">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  prefetch={false}
                  aria-current={current === l.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="block py-3.5 text-esprit-ivory/90 aria-[current=page]:text-esprit-champagne"
                >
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
