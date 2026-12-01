"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Glass card with a restrained 3D tilt and a champagne highlight that follows the pointer.
 * Fine pointers only; touch and reduced-motion users get a flat card. One rAF per move, transform-only.
 */
export function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
      el.style.setProperty("--hx", `${x * 100}%`);
      el.style.setProperty("--hy", `${y * 100}%`);
    });
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="h-full [perspective:1200px]">
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className={cn(
          "esprit-glass group relative h-full overflow-hidden transition-[transform,box-shadow] duration-400 ease-esprit [transform-style:preserve-3d]",
          "[transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] hover:shadow-[0_0_0_1px_rgba(193,139,114,0.35),var(--esprit-shadow-deep)]",
          className,
        )}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] opacity-0 transition-opacity duration-400 group-hover:opacity-100 [background:radial-gradient(320px_circle_at_var(--hx,50%)_var(--hy,50%),rgba(193,139,114,0.18),transparent_60%)]" />
        {children}
      </div>
    </div>
  );
}
