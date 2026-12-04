import { describe, expect, it } from "vitest";
import { hasPlaceholder, live, liveList } from "@/lib/live";

describe("live", () => {
  it("leaves finished copy untouched", () => {
    expect(live("Warm rooms. Quiet hours.")).toBe("Warm rooms. Quiet hours.");
  });

  it("drops whole sentences that contain a placeholder", () => {
    expect(live("Come to [address]. We will greet you.")).toBe("We will greet you.");
    expect(live("[duration], [price]")).toBe("");
  });

  it("treats a bracketed group as part of one sentence, even with full stops inside", () => {
    expect(live("Before. [A line. Another.] After.")).toBe("Before.");
    expect(live("[A line. Another.] Then this. Kept.")).toBe("Kept.");
  });

  it("handles empty input", () => {
    expect(live(undefined)).toBe("");
    expect(live(null)).toBe("");
    expect(live("")).toBe("");
  });
});

describe("liveList and hasPlaceholder", () => {
  it("keep only complete items", () => {
    expect(liveList(["Open daily.", "Cancel by [time]."])).toEqual(["Open daily."]);
    expect(hasPlaceholder("a [b]")).toBe(true);
    expect(hasPlaceholder("ab")).toBe(false);
  });
});
