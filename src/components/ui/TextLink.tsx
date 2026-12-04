import Link from "next/link";
import { cn } from "@/lib/cn";

/** Informational next step ("See the treatments", "How a visit works"). The underline draws in on hover. */
export function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center gap-3 font-ui text-[13px] font-medium tracking-[0.04em] text-esprit-ivory",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-esprit-ivory focus-visible:ring-offset-4 focus-visible:ring-offset-esprit-obsidian",
        className,
      )}
    >
      <span className="relative pb-1">
        {children}
        <span className="absolute inset-x-0 bottom-0 h-px origin-left bg-esprit-line" />
        <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-esprit-champagne transition-transform duration-(--esprit-dur-slow) ease-emphasized group-hover:scale-x-100" />
      </span>
    </Link>
  );
}
