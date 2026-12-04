import { cn } from "@/lib/cn";
import { live } from "@/lib/live";

type Props = {
  headline: string;
  subline?: string;
  body?: string;
  as?: "h1" | "h2" | "h3";
  size?: "hero" | "section" | "support";
  className?: string;
};

const sizes = {
  hero: "text-[clamp(54px,7.2vw,104px)] leading-[0.96] tracking-[-0.03em]",
  section: "text-[length:var(--esprit-fs-section)] leading-[1.02] tracking-[-0.02em]",
  support: "text-[clamp(28px,2.9vw,42px)] leading-[1.08] tracking-[-0.01em]",
};

/** Headline (inks in word by word on scroll), subline and body. Placeholder sentences are dropped (lib/live). */
export function Heading({ headline, subline: rawSubline, body: rawBody, as: Tag = "h2", size = "section", className }: Props) {
  const subline = live(rawSubline);
  const body = live(rawBody);
  return (
    <div className={cn("max-w-[640px]", className)}>
      <Tag data-ink className={cn("m-0 font-display font-normal text-esprit-ivory", sizes[size])}>
        {headline}
      </Tag>
      {subline && (
        <p data-animate className="mt-5 font-display text-[clamp(20px,1.7vw,24px)] italic leading-[1.4] text-esprit-champagne">
          {subline}
        </p>
      )}
      {body && (
        <p data-animate className="mt-6 max-w-[520px] text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted">
          {body}
        </p>
      )}
    </div>
  );
}
