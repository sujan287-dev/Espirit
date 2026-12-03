/**
 * Launch guard for copy placeholders.
 *
 * copy.ts keeps bracketed placeholders ("[price]", "[address]") word for word, on purpose, until real details
 * arrive. These helpers drop them at render time so nothing bracketed reaches a live page:
 *
 *   live("Come to [address]. We will greet you.")  → "We will greet you."
 *   live("[duration], [price]")                     → ""   (callers render nothing for an empty string)
 *
 * The unit is the sentence: a sentence that contains any part of a [...] group is removed whole, so no
 * half-sentence is ever shown. Sentence ends inside brackets do not split ("[A line. Another.]" is one unit).
 * Filling a value in copy.ts makes its sentence appear again with no code change.
 */

/** Splits on . ! ? … followed by whitespace, but only outside [ ] groups. */
function sentences(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "[") depth++;
    else if (ch === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0 && (ch === "." || ch === "!" || ch === "?" || ch === "…") && /\s/.test(text[i + 1] ?? "")) {
      out.push(text.slice(start, i + 1));
      start = i + 1;
    }
  }
  out.push(text.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

export const hasPlaceholder = (text: string) => /[[\]]/.test(text);

/** The text with every placeholder sentence removed; "" if nothing is left. */
export function live(text: string | null | undefined): string {
  if (!text) return "";
  if (!hasPlaceholder(text)) return text;
  return sentences(text)
    .filter((s) => !hasPlaceholder(s))
    .join(" ");
}

/** Keeps only list items that have no placeholder at all (policy lines are not cut mid-way). */
export function liveList<T extends string>(items: readonly T[]): T[] {
  return items.filter((s) => !hasPlaceholder(s));
}
