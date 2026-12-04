import { cn } from "@/lib/cn";

const pad = {
  none: "",
  md: "p-[clamp(24px,3.5vw,48px)]",
  lg: "p-[clamp(28px,4vw,56px)]",
} as const;

type CardProps = React.ComponentProps<"div"> & { padding?: keyof typeof pad };

/** The frosted glass panel (`.esprit-glass`): the form, its confirmation, and feature panels sit on it. */
export function Card({ padding = "md", className, ...rest }: CardProps) {
  return <div className={cn("esprit-glass", pad[padding], className)} {...rest} />;
}
