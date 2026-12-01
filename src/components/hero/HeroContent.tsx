import { Button } from "@/components/ui/Button";
import { BOOKING_HREF } from "@/components/layout/Navigation";

// Copy from copy.md › Home › Hero, word for word.
export function HeroContent() {
  return (
    <div data-scroll="copy" className="relative z-[3] w-full max-w-[var(--esprit-hero-text)] [text-shadow:0_2px_24px_rgba(22,13,18,0.65)] md:[text-shadow:none]">
      <h1 className="m-0 font-display text-[58px] font-normal leading-[0.94] tracking-[-0.03em] md:text-[clamp(54px,7.2vw,120px)]">
        <span data-reveal="headline" className="block">Warm rooms.</span>
        <span data-reveal="headline" className="block italic text-esprit-champagne">Quiet hours.</span>
      </h1>
      <p data-reveal="support" className="mt-[22px] max-w-[320px] text-[15px] leading-[1.8] text-esprit-muted md:mt-[30px] md:max-w-[470px] md:text-[clamp(15px,1.18vw,17px)]">
        Esprit is a spa in Dubai. We give each treatment its full time.
      </p>
      <div data-reveal="support" className="mt-7 flex md:mt-[38px]">
        <Button href={BOOKING_HREF}>Book a treatment</Button>
      </div>
    </div>
  );
}
