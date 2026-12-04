/** Thin ivory line fading downward. Decorative only; no text. */
export function ScrollIndicator() {
  return (
    <div
      aria-hidden
      data-reveal="support"
      className="absolute bottom-5 left-[var(--esprit-page-padding)] z-[4] h-10 w-px bg-gradient-to-b from-esprit-ivory to-transparent opacity-70 max-md:landscape:hidden md:bottom-7 md:h-16"
    />
  );
}
