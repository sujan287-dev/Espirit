import { Container } from "@/components/layout/Container";
import { cn } from "@/lib/cn";

export function Section({ children, id, className, tone = "obsidian" }: { children: React.ReactNode; id?: string; className?: string; tone?: "obsidian" | "cherry" | "warm" }) {
  return (
    <section
      id={id}
      className={cn(
        "relative py-[var(--esprit-section-pad)]",
        tone === "cherry" ? "esprit-lit" : tone === "warm" ? "esprit-warm" : "bg-esprit-obsidian",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}
