import { cn } from "@/lib/cn";

/**
 * Design-comp annotation (dashed, muted). Used only where copy.md asks for a note to stay
 * visible on the comp, or for an image to be marked as a placeholder.
 */
export function Annotation({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "rounded-[var(--esprit-radius-sm)] border border-dashed border-esprit-champagne/40 bg-esprit-obsidian/60 px-3 py-2 font-ui text-[11px] leading-[1.6] text-esprit-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function PlaceholderTag({ className }: { className?: string }) {
  return (
    <span className={cn("absolute left-3 top-3 z-[2] rounded-[var(--esprit-radius-sm)] border border-dashed border-esprit-ivory/40 bg-esprit-obsidian/70 px-2 py-1 font-ui text-[10px] uppercase tracking-[0.14em] text-esprit-ivory/80", className)}>
      Placeholder image
    </span>
  );
}
