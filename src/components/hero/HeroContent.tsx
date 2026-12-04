import { Button } from "@/components/ui/Button";
import { BOOKING_HREF } from "@/components/layout/Navigation";
import { ROUTES } from "@/content/copy";

// Headline and intro stay the home hero copy. "Explore services" is the secondary action.
export function HeroContent() {
  return (
    <div data-scroll="copy" className="relative z-[3] w-full max-w-[var(--esprit-hero-text)] [text-shadow:0_2px_24px_rgba(22,13,18,0.65)] md:[text-shadow:none]">
      <h1 className="m-0 font-display text-[clamp(46px,14.5vw,58px)] font-normal leading-[0.94] tracking-[-0.03em] max-md:landscape:text-[clamp(30px,7.4svh,40px)] md:text-[clamp(54px,7.2vw,120px)]">
        <span data-reveal="headline" className="block">Warm rooms.</span>
        <span data-reveal="headline" className="block italic text-esprit-champagne">Quiet hours.</span>
      </h1>
      <p data-reveal="support" className="mt-4 max-w-[34ch] text-[15px] leading-[1.65] text-esprit-muted max-md:landscape:mt-2 max-md:landscape:text-[14px] max-md:landscape:leading-snug md:mt-[30px] md:max-w-[470px] md:text-[clamp(15px,1.18vw,17px)] md:leading-[1.8]">
        Esprit is a spa in Dubai. We give each treatment its full time.
      </p>
      <div data-reveal="support" className="mt-5 flex flex-wrap items-center gap-3 max-md:landscape:mt-3 max-md:landscape:flex-nowrap max-md:landscape:gap-2 md:mt-[38px]">
        <Button href={BOOKING_HREF} className="min-h-11 whitespace-nowrap max-md:landscape:px-4">Book a treatment</Button>
        <Button href={ROUTES.services} variant="secondary" className="min-h-11 whitespace-nowrap border-esprit-ivory/40 max-md:landscape:px-4">
          Explore services
        </Button>
      </div>
    </div>
  );
}
