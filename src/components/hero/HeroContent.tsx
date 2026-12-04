import { Fragment, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { HeroLine } from "./HeroLine";
import { BOOKING_HREF } from "@/components/layout/Navigation";
import { ROUTES } from "@/content/copy";

// Copy from copy.md › Home › Hero, word for word.
// Each headline line sits in a clipping mask and is rendered as letters on the server, so CSS raises them through the
// mask from first paint (home.css › .hm-rise) without waiting for JavaScript: the headline is the page's Largest
// Contentful Paint. Once the entrance is over, HeroLine (Motion) lets the line lean toward the cursor. Screen readers
// get each line as plain text; the letters are hidden from them. The h1 id names the hero section.
const HEADLINE = ["Warm rooms.", "Quiet hours."] as const;

/** Letters of one line, each in its own span. `start` continues the stagger count (--i) from the line above. */
function Letters({ text, start = 0 }: { text: string; start?: number }) {
  let i = start;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            <span className="hm-word">
              {Array.from(word, (ch, c) => (
                <span key={c} className="hm-char hm-rise" style={{ "--i": i++ } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}

const letterCount = (text: string) => text.replaceAll(" ", "").length;

export function HeroContent() {
  return (
    <div data-scroll="copy" className="relative z-[3] w-full will-change-transform max-w-[var(--esprit-hero-text)] short:max-w-[56%]">
      <h1 id="hero-title" className="m-0 font-display text-[58px] font-normal leading-[0.94] tracking-[-0.03em] text-esprit-ivory md:text-[clamp(54px,min(7.2vw,15svh),120px)] short:text-[clamp(32px,10svh,48px)]!">
        <span className="hm-split-mask block pr-[0.12em] pt-[0.12em] -mt-[0.12em]">
          <HeroLine depth={8} className="block">
            <Letters text={HEADLINE[0]} />
          </HeroLine>
        </span>
        <span className="hm-split-mask block pr-[0.12em] pt-[0.12em] -mt-[0.12em]">
          <HeroLine depth={14} className="block italic text-esprit-champagne">
            <Letters text={HEADLINE[1]} start={letterCount(HEADLINE[0])} />
          </HeroLine>
        </span>
      </h1>
      {/* no entrance: this line is read first, so it is there from first paint (one focal entrance: the headline) */}
      <p className="mt-[22px] max-w-[320px] text-[15px] leading-[1.8] text-esprit-muted md:mt-[30px] md:max-w-[470px] md:text-[clamp(15px,1.18vw,17px)] short:mt-3! short:text-[14px]! short:leading-[1.6]!">
        Esprit is a spa in Dubai. We give each treatment its full time.
      </p>
      <div data-reveal="support" className="mt-7 flex flex-wrap items-center gap-3 max-[359px]:gap-2 md:mt-[38px] md:gap-4 short:mt-4!">
        <Magnetic>
          <Button href={BOOKING_HREF} className="px-3.5 min-[360px]:px-5 sm:px-[26px]">Book a treatment</Button>
        </Magnetic>
        <Button href={ROUTES.services} variant="secondary" className="px-3.5 min-[360px]:px-5 sm:px-[26px]">Our services</Button>
      </div>
    </div>
  );
}
