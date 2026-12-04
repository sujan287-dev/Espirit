import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { TextLink } from "@/components/ui/TextLink";
import { contrast } from "@/lib/contrast";
import { durationMs, easingCss, spring, stagger } from "@/motion/tokens";
import { MotionDemos } from "./MotionDemos";

export const metadata: Metadata = { title: "UI preview", robots: { index: false, follow: false } };

/** Colour tokens as hex (mirrors src/styles/esprit-tokens.css). */
const C = {
  obsidian: "#160D12",
  cherry: "#351522",
  burgundy: "#762D43",
  champagne: "#C18B72",
  ivory: "#E9D8C8",
  muted: "#D6C6BB",
  pearl: "#F6EEE7",
  error: "#D9958A",
};

const PAIRS: Array<[string, keyof typeof C, keyof typeof C, string]> = [
  ["Body and headings", "ivory", "obsidian", "text"],
  ["Body on section band", "ivory", "cherry", "text"],
  ["Secondary text", "muted", "obsidian", "text"],
  ["Secondary on section band", "muted", "cherry", "text"],
  ["Champagne accents", "champagne", "obsidian", "text"],
  ["Primary button label", "obsidian", "champagne", "text"],
  ["Error message", "error", "cherry", "text"],
];

/**
 * Local component preview (State 2): primitives in every state, the palette with measured contrast, the type scale,
 * and the motion tokens running live. Development only: production builds answer 404 and robots never index it.
 */
export default function UiPreview() {
  if (process.env.NODE_ENV === "production") notFound();

  const section = "border-t border-esprit-line py-14";
  const h2 = "m-0 mb-8 font-display text-[clamp(28px,2.9vw,42px)] font-normal text-esprit-ivory";

  return (
    <main id="main" className="pt-[calc(var(--esprit-nav-height)+48px)] pb-24">
      <Container>
        <h1 className="m-0 font-display text-[clamp(54px,7.2vw,104px)] font-normal leading-[0.96] tracking-[-0.03em]">UI preview</h1>

        <section className={section}>
          <h2 className={h2}>Buttons and links</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Button href="#">Primary link</Button>
            <Button href="#" variant="secondary">Secondary link</Button>
            <Button href="#" size="sm">Small</Button>
            <Button>Button</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
            <Button variant="secondary" disabled>Secondary disabled</Button>
            <TextLink href="#">Text link</TextLink>
          </div>
          <p className="mt-4 text-[13px] text-esprit-muted">Tab through to see focus rings; hover and press for the other states.</p>
        </section>

        <section className={section}>
          <h2 className={h2}>Fields and card</h2>
          <Card className="grid max-w-[720px] gap-6 md:grid-cols-2">
            <Field id="dev-a" label="Default" describedBy={["dev-hint"]}>
              {(c) => <input {...c} placeholder="Placeholder text" />}
            </Field>
            <Field id="dev-b" label="Invalid" invalid describedBy={["dev-hint"]}>
              {(c) => <input {...c} defaultValue="Needs a fix" />}
            </Field>
            <Field id="dev-c" label="Disabled">
              {(c) => <input {...c} disabled placeholder="Disabled" className={`${c.className} disabled:opacity-50`} />}
            </Field>
            <Field id="dev-d" label="Multiline" multiline className="md:col-span-2">
              {(c) => <textarea {...c} placeholder="Longer text" />}
            </Field>
            <p id="dev-hint" className="m-0 text-[13px] text-esprit-muted md:col-span-2">Hint text, tied to fields with aria-describedby.</p>
          </Card>
        </section>

        <section className={section}>
          <h2 className={h2}>Palette and contrast (WCAG AA: 4.5 text, 3 large text)</h2>
          <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
            {PAIRS.map(([label, fg, bg]) => {
              const ratio = contrast(C[fg], C[bg]);
              return (
                <li key={label} className="flex items-center gap-4 rounded-[var(--esprit-radius-md)] border border-esprit-line p-3">
                  <span className="grid h-12 w-20 shrink-0 place-items-center rounded-[var(--esprit-radius-sm)] font-ui text-[13px]" style={{ background: C[bg], color: C[fg] }}>Aa</span>
                  <span className="flex-1 font-ui text-[13px]">
                    {label}
                    <span className="block text-esprit-muted">{fg} on {bg}</span>
                  </span>
                  <span className="font-ui text-[13px] tabular-nums">{ratio.toFixed(2)}:1 {ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large" : "fail"}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={section}>
          <h2 className={h2}>Type scale</h2>
          <div className="grid gap-5">
            <p className="m-0 font-display text-[length:var(--esprit-fs-hero)] leading-none">Hero, Cormorant</p>
            <p className="m-0 font-display text-[length:var(--esprit-fs-section)] leading-none">Section, Cormorant</p>
            <p className="m-0 font-display text-[length:var(--esprit-fs-heading)]">Heading, Cormorant</p>
            <p className="m-0 font-display text-[clamp(20px,1.7vw,24px)] italic text-esprit-champagne">Subline, Cormorant italic</p>
            <p className="m-0 max-w-[520px] text-[clamp(15px,1.18vw,17px)] leading-[1.8] text-esprit-muted">Body, Manrope. Readable at every size, never below 15px, with a long line height for calm reading.</p>
            <p className="m-0 font-ui text-[12px] font-medium tracking-[0.08em] text-esprit-champagne">UI LABEL, INTER</p>
          </div>
        </section>

        <section className={section}>
          <h2 className={h2}>Motion tokens</h2>
          <dl className="mb-10 grid gap-x-10 gap-y-2 font-ui text-[13px] md:grid-cols-3">
            {Object.entries(durationMs).map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-esprit-line py-2"><dt>{k}</dt><dd className="m-0 tabular-nums text-esprit-muted">{v}ms</dd></div>
            ))}
            {Object.entries(easingCss).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-esprit-line py-2"><dt>{k}</dt><dd className="m-0 text-esprit-muted">{v}</dd></div>
            ))}
            {Object.entries(spring).map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-esprit-line py-2"><dt>spring {k}</dt><dd className="m-0 tabular-nums text-esprit-muted">{v.stiffness}/{v.damping}/{v.mass}</dd></div>
            ))}
            {Object.entries(stagger).map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-esprit-line py-2"><dt>stagger {k}</dt><dd className="m-0 tabular-nums text-esprit-muted">{v * 1000}ms</dd></div>
            ))}
          </dl>
          <MotionDemos />
          <p className="mt-6 text-[13px] text-esprit-muted">With reduced motion on, the dots jump to their end state: Motion drops transform animation for those visitors.</p>
        </section>
      </Container>
    </main>
  );
}
