import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary";
type Size = "md" | "sm";

/**
 * States: hover (primary lifts and blooms, secondary warms its border), press (settles back and shrinks slightly),
 * keyboard focus (2px ivory ring with an obsidian gap), disabled (half opacity), loading (aria-busy, progress cursor).
 * All CSS transitions on token durations. A Magnetic wrapper (Motion) may move the whole button; it does that on its
 * own element, so the two never touch the same transform.
 */
const base =
  "inline-flex items-center justify-center gap-2.5 rounded-[var(--esprit-radius-md)] font-ui font-semibold tracking-[0.02em] " +
  "transition-[transform,box-shadow,border-color,color,opacity] duration-(--esprit-dur-base) ease-standard " +
  "active:translate-y-0 active:scale-[0.98] active:duration-(--esprit-dur-instant) " +
  "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--esprit-color-obsidian),0_0_0_4px_var(--esprit-color-ivory)] " +
  "disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress aria-busy:opacity-70";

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

type Common = { children: React.ReactNode; variant?: Variant; size?: Size; className?: string };

type LinkButtonProps = Common & { href: string } & Omit<React.ComponentProps<typeof Link>, "href" | "className" | "children">;

type NativeButtonProps = Common & {
  href?: undefined;
  /** the action is running: stays focusable, ignores presses, and says so to assistive tech */
  loading?: boolean;
} & Omit<React.ComponentProps<"button">, "className" | "children">;

/** A link styled as a button (navigation), or a real <button> when there is no href (form actions). */
export function Button(props: LinkButtonProps | NativeButtonProps) {
  if (props.href !== undefined) {
    const { href, children, variant = "primary", size = "md", className, ...rest } = props;
    return (
      <Link href={href} prefetch={false} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
        {children}
      </Link>
    );
  }
  const { children, variant = "primary", size = "md", className, loading = false, type = "button", onClick, ...rest } = props;
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      onClick={(e) => (loading ? e.preventDefault() : onClick?.(e))}
      className={cn(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {children}
    </button>
  );
}
