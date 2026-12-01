import { cn } from "@/lib/cn";

/** Max 1600px content column with the fluid page padding token. */
export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[var(--esprit-content-max)] px-[var(--esprit-page-padding)]", className)}>
      {children}
    </div>
  );
}
