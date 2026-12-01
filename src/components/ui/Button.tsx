import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-[var(--esprit-radius-md)] font-ui font-semibold tracking-[0.02em] " +
  "transition-[transform,box-shadow,border-color,color] duration-300 ease-esprit " +
  "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--esprit-color-obsidian),0_0_0_3px_var(--esprit-color-ivory)]";

const variants: Record<Variant, string> = {
  // champagne fill, lifts and blooms a soft champagne glow on hover
  primary:
    "bg-esprit-champagne text-esprit-obsidian border border-[rgba(233,216,200,0.45)] shadow-[var(--esprit-shadow-deep)] " +
    "hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(233,216,200,0.55),0_0_48px_6px_var(--esprit-glow),var(--esprit-shadow-deep)]",
  // transparent with a 1px translucent ivory border
  secondary: "bg-transparent text-esprit-ivory border border-esprit-line hover:border-esprit-champagne hover:text-esprit-pearl",
};

const sizes: Record<Size, string> = {
  md: "px-[26px] py-[17px] text-[13px]",
  sm: "px-5 py-[13px] text-xs font-medium",
};

type ButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
} & Omit<React.ComponentProps<typeof Link>, "href" | "className" | "children">;

export function Button({ href, children, variant = "primary", size = "md", className, ...rest }: ButtonProps) {
  return (
    <Link href={href} prefetch={false} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </Link>
  );
}
