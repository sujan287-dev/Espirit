import { Button } from "@/components/ui/Button";
import { BOOKING_HREF } from "@/components/layout/Navigation";
import { ROUTES } from "@/content/copy";

// Copy from copy.md › Home › Hero, word for word.
// Each headline line sits in a clipping mask; HomeMotion splits it into characters that rise through the mask
// and then lean toward the cursor (data-hm="hero-line").
export function HeroContent() {
  return (
    <div data-scroll="copy" className="relative z-[3] w-full max-w-[var(--esprit-hero-text)]">
      <h1 className="m-0 font-display text-[58px] font-normal leading-[0.94] tracking-[-0.03em] text-esprit-ivory md:text-[clamp(54px,7.2vw,120px)]">
        <span data-reveal="headline" className="hm-split-mask block pr-[0.12em] pt-[0.12em] -mt-[0.12em]">
          <span data-hm="hero-line" className="block">Warm rooms.</span>
        </span>
        <span data-reveal="headline" className="hm-split-mask block pr-[0.12em] pt-[0.12em] -mt-[0.12em]">
          <span data-hm="hero-line" className="block italic text-esprit-champagne">Quiet hours.</span>
        </span>
      </h1>
      <p data-reveal="support" className="mt-[22px] max-w-[320px] text-[15px] leading-[1.8] text-esprit-muted md:mt-[30px] md:max-w-[470px] md:text-[clamp(15px,1.18vw,17px)]">
        Esprit is a spa in Dubai. We give each treatment its full time.
      </p>
      <div data-reveal="support" className="mt-7 flex flex-wrap items-center gap-3 max-[359px]:gap-2 md:mt-[38px] md:gap-4">
        <span data-hm="magnet" className="inline-block">
          <Button href={BOOKING_HREF} className="px-3.5 min-[360px]:px-5 sm:px-[26px]">Book a treatment</Button>
        </span>
        <Button href={ROUTES.services} variant="secondary" className="px-3.5 min-[360px]:px-5 sm:px-[26px]">Our services</Button>
      </div>
    </div>
  );
}
