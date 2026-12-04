import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HERO_SEQUENCE } from "@/motion/hero";
import { duration, durationMs, easing, easingCss, reduced, spring, stagger, tween } from "@/motion/tokens";

const css = readFileSync(new URL("../../src/styles/esprit-tokens.css", import.meta.url), "utf8");
const cssVar = (name: string) => {
  const m = new RegExp(`--${name}:\\s*([^;]+);`).exec(css);
  if (!m) throw new Error(`--${name} is not defined in esprit-tokens.css`);
  return m[1].trim();
};

describe("motion tokens", () => {
  it("match the spec scale", () => {
    expect(durationMs).toEqual({ instant: 100, fast: 160, base: 240, slow: 420, narrative: 700 });
    expect(stagger).toEqual({ tight: 0.03, base: 0.05, loose: 0.08 });
    expect(Object.keys(easing)).toEqual(["standard", "emphasized", "decelerate", "accelerate"]);
    expect(Object.keys(spring)).toEqual(["subtle", "responsive", "playful", "heavy"]);
  });

  it("keep seconds and milliseconds in step", () => {
    for (const k of Object.keys(duration) as (keyof typeof duration)[]) expect(duration[k] * 1000).toBeCloseTo(durationMs[k]);
  });

  it("are mirrored exactly by the CSS custom properties", () => {
    for (const [k, ms] of Object.entries(durationMs)) expect(cssVar(`esprit-dur-${k}`)).toBe(`${ms}ms`);
    for (const [k, value] of Object.entries(easingCss)) expect(cssVar(`esprit-ease-${k}`)).toBe(value);
    expect(cssVar("esprit-ease")).toBe("var(--esprit-ease-emphasized)");
    for (const [k, s] of Object.entries(stagger)) expect(cssVar(`esprit-stagger-${k}`)).toBe(`${Math.round(s * 1000)}ms`);
  });

  it("give springs that settle (damped) and a reduced-motion path with no travel", () => {
    for (const s of Object.values(spring)) expect(s.damping).toBeGreaterThan(0);
    expect(reduced.instant.duration).toBe(0);
    expect(reduced.fade.duration).toBe(duration.fast);
  });

  it("build Motion transitions from tokens", () => {
    expect(tween("base", "decelerate")).toEqual({ duration: 0.24, ease: easing.decelerate });
  });

  it("put the hero headline on screen within the first second", () => {
    expect(HERO_SEQUENCE.headline.at).toBeLessThanOrEqual(duration.instant);
    expect(HERO_SEQUENCE.headline.dur).toBe(duration.narrative);
  });
});
