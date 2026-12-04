import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { HmHeading } from "./HmHeading";

type Props = { headline: string; subline: string; body: string };

/**
 * "The room". Desktop: pinned; the photograph opens from an inset frame to the full column while the
 * headline lights up word by word (all scrubbed by HomeMotion). Mobile: same moves, unpinned.
 */
export function HomeRoom({ headline, subline, body }: Props) {
  return (
    <section data-hm="room" className="esprit-lit relative flex min-h-svh items-center py-[clamp(72px,9vh,128px)]">
      <Container>
        <div className="grid items-center gap-10 md:grid-cols-12 md:gap-14">
          <div className="md:col-span-5">
            <HmHeading headline={headline} subline={subline} body={body} />
          </div>
          <div className="md:col-span-7">
            <figure
              data-hm="room-img"
              className="relative m-0 aspect-[16/11] overflow-hidden rounded-[14px] bg-esprit-cherry shadow-[var(--esprit-shadow-deep)] md:max-h-[72svh] md:w-full"
            >
              <div data-hm="room-img-inner" className="absolute inset-0">
                <Image src="/images/b/home-room.webp" alt="" fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover" />
              </div>
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(53,21,34,0)_62%,rgba(53,21,34,0.4))]" />
            </figure>
          </div>
        </div>
      </Container>
    </section>
  );
}
