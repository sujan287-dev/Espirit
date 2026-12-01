import { cn } from "@/lib/cn";

/** Small uppercase label (Inter 500, 10–11px). Text must come from copy.md. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("font-ui text-[clamp(10px,0.76vw,11px)] font-medium uppercase tracking-[0.14em] text-esprit-champagne", className)}>
      {children}
    </p>
  );
}
