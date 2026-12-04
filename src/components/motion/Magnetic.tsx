"use client";

import { cn } from "@/lib/cn";
import { usePointerEffect } from "@/motion/usePointerEffect";

/**
 * Wraps a call to action so it leans toward a nearby cursor on a responsive spring and settles back when the
 * cursor leaves (Motion, see motion/pointer.ts). Mouse and trackpad only; touch, pen and reduced motion leave it
 * still. The wrapper owns this transform; the button inside keeps its own hover lift.
 */
export function Magnetic({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = usePointerEffect<HTMLSpanElement>((fx, el) => fx.magnet(el));
  return (
    <span ref={ref} className={cn("inline-block", className)}>
      {children}
    </span>
  );
}
