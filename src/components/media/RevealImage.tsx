import Image from "next/image";
import { cn } from "@/lib/cn";
import { PlaceholderTag } from "@/components/ui/Annotation";

type Props = {
  name: string; // file in /public/images/b/<name>.webp
  ratio?: string; // CSS aspect-ratio
  sizes?: string;
  priority?: boolean;
  parallax?: boolean;
  placeholder?: boolean;
  className?: string;
};

/**
 * Image in a rounded frame. data-mask → vertical clip reveal on scroll;
 * data-parallax → the inner layer drifts slightly (scrubbed). Both are skipped under reduced motion.
 */
export function RevealImage({ name, ratio = "4 / 5", sizes = "(min-width: 768px) 50vw, 100vw", priority, parallax = true, placeholder, className }: Props) {
  return (
    <figure
      data-mask
      className={cn("relative m-0 overflow-hidden rounded-[var(--esprit-radius-lg)] border border-esprit-line bg-esprit-cherry shadow-[var(--esprit-shadow-deep)]", className)}
      style={{ aspectRatio: ratio }}
    >
      <div data-parallax={parallax ? "" : undefined} className="absolute inset-[-8%_0]">
        <Image src={`/images/b/${name}.webp`} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(22,13,18,0)_55%,rgba(22,13,18,0.45))]" />
      {placeholder && <PlaceholderTag />}
    </figure>
  );
}
