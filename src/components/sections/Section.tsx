import { Container } from "@/components/layout/Container";
import { cn } from "@/lib/cn";

export function Section({ children, id, className, tone = "obsidian" }: { children: React.ReactNode; id?: string; className?: string; tone?: "obsidian" | "cherry" }) {
  return (
    <section
      id={id}
      className={cn(
        "relative py-[var(--esprit-section-pad)]",
        tone === "cherry" ? "bg-[linear-gradient(180deg,#160D12_0%,#351522_18%,#351522_82%,#160D12_100%)]" : "bg-esprit-obsidian",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}
