import { cn } from "@/lib/cn";
import { live } from "@/lib/live";

type Props = {
  headline: string;
  subline?: string;
  body?: string;
  as?: "h1" | "h2" | "h3";
  size?: "section" | "support";
  className?: string;
};

const sizes = {
  section: "text-[length:var(--esprit-fs-section)] leading-[1.02] tracking-[-0.02em]",
  support: "text-[clamp(28px,2.9vw,42px)] leading-[1.08] tracking-[-0.01em]",
};

/**
 * Home heading. Motion hooks only, with no hidden-by-CSS state, so nothing can stay invisible:
 *  data-hm="words" → HomeMotion splits it into words and lights them up as you scroll (never below INK_FLOOR)
 *  data-hm="fade"  → HomeMotion rises subline/body in once when they reach the screen
 */
export function HmHeading({ headline, subline: rawSubline, body: rawBody, as: Tag = "h2", size = "section", className }: Props) {
  const subline = live(rawSubline);
  const body = live(rawBody);
  return (
    <div className={cn("max-w-[640px]", className)}>
      <Tag data-hm="words" className={cn("m-0 font-display font-normal text-esprit-ivory", sizes[size])}>
        {headline}
      </Tag>
      {subline && (
        <p data-hm="fade" className="mt-5 font-display text-[clamp(20px,1.7vw,24px)] italic leading-[1.4] text-esprit-champagne">
          {subline}
        </p>
      )}
      {body && (
        <p data-hm="fade" className="mt-6 max-w-[520px] text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted">
          {body}
        </p>
      )}
    </div>
  );
}
