import { RevealImage } from "@/components/media/RevealImage";
import { Card } from "@/components/ui/Card";
import { Heading } from "./Heading";
import { cn } from "@/lib/cn";
import { live } from "@/lib/live";

type Props = {
  headline: string;
  subline?: string;
  body?: string;
  meta?: string;
  image: string;
  ratio?: string;
  flip?: boolean;
  as?: "h2" | "h3";
  children?: React.ReactNode;
};

/** Image on one side, a dark glass text panel overlapping it on the other. Alternates with `flip`. */
export function SplitFeature({ headline, subline, body, meta: rawMeta, image, ratio = "4 / 5", flip, as = "h2", children }: Props) {
  const meta = live(rawMeta);
  return (
    <div className="grid items-center gap-10 md:grid-cols-12 md:gap-0">
      <div className={cn("md:col-span-6", flip ? "md:order-2 md:col-start-7" : "md:col-start-1")}>
        <RevealImage name={image} ratio={ratio} />
      </div>
      <div className={cn("relative z-[2] md:col-span-6", flip ? "md:order-1 md:col-start-1 md:-mr-[12%] md:pr-0" : "md:col-start-7 md:-ml-[12%]")}>
        <Card data-animate padding="lg">
          <Heading headline={headline} subline={subline} body={body} as={as} size={as === "h3" ? "support" : "section"} />
          {meta && <p data-animate className="mt-8 font-ui text-[12px] font-medium tracking-[0.08em] text-esprit-champagne">{meta}</p>}
          {children}
        </Card>
      </div>
    </div>
  );
}
