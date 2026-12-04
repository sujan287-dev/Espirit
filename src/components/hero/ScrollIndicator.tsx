/** Thin ink line fading downward. Decorative only; no text. */
export function ScrollIndicator() {
  return (
    <div
      aria-hidden
      data-reveal="support"
      className="absolute bottom-7 left-[var(--esprit-page-padding)] z-[4] h-16 w-px bg-gradient-to-b from-esprit-ivory to-transparent opacity-60 short:hidden [@media(max-height:680px)]:hidden"
    />
  );
}
