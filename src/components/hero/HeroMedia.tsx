import { getImageProps } from "next/image";

const ALT = ""; // decorative: the headline carries the meaning

/**
 * The hero photograph, art-directed: a portrait still on phones, a landscape still from 768px up. One <picture>, so
 * the browser downloads only the one it shows. It paints from first load (it is the page's largest image), so it is
 * never hidden for the entrance; under .esprit-intro it only settles from a slight zoom (transform, home.css).
 * Gradients keep the headline and the nav readable over it: from the left on desktop, from the top on phones.
 */
export function HeroMedia() {
  const common = { alt: ALT, fill: true, priority: true, sizes: "100vw" } as const;
  const {
    props: { srcSet: mobile },
  } = getImageProps({ ...common, src: "/images/b/hero-mobile.webp", quality: 80 });
  const { props: desktop } = getImageProps({ ...common, src: "/images/b/hero-desktop.webp", quality: 80 });

  return (
    <div aria-hidden data-scroll="scene" className="pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-[transform,opacity]">
      <div className="hm-hero-photo absolute inset-0 max-md:portrait:top-[7svh] max-md:portrait:[mask-image:linear-gradient(180deg,transparent,#000_14%)]">
        <picture>
          <source media="(max-width: 767px) and (orientation: portrait)" srcSet={mobile} />
          <img {...desktop} alt={ALT} className="object-cover object-[72%_center] md:object-[68%_center]" />
        </picture>
      </div>
      {/* desktop and landscape: dark from the left, under the copy */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,13,18,0.9)_0%,rgba(22,13,18,0.62)_32%,rgba(22,13,18,0.12)_60%,rgba(22,13,18,0)_78%)] max-md:portrait:hidden" />
      {/* phones: dark from the top, under the copy and buttons; the guest stays clear below */}
      <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(22,13,18,0.88)_0%,rgba(22,13,18,0.66)_34%,rgba(22,13,18,0.18)_56%,rgba(22,13,18,0)_70%)] max-md:portrait:block" />
      {/* the nav sits on the photo: a soft shade along the top */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[rgba(22,13,18,0.55)] to-transparent" />
    </div>
  );
}
