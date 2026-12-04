import { describe, expect, it } from "vitest";
import { contrast } from "@/lib/contrast";

describe("contrast", () => {
  it("matches the WCAG reference values", () => {
    expect(contrast("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#FFFFFF")).toBeCloseTo(4.48, 2);
  });

  it("keeps the palette's text pairs at AA", () => {
    const AA = 4.5;
    expect(contrast("#E9D8C8", "#160D12")).toBeGreaterThan(AA); // ivory on obsidian
    expect(contrast("#D6C6BB", "#351522")).toBeGreaterThan(AA); // muted on black cherry
    expect(contrast("#160D12", "#C18B72")).toBeGreaterThan(AA); // button label on champagne
    expect(contrast("#D9958A", "#351522")).toBeGreaterThan(AA); // error text on the glass band
  });

  it("rejects malformed colours", () => {
    expect(() => contrast("red", "#000000")).toThrow();
  });
});
