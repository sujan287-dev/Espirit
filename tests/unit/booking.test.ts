import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clean, validate, type BookingValues } from "@/lib/booking";

const base: BookingValues = { name: "Lina", phone: "", email: "lina@example.com", treatment: "", date: "Friday", message: "" };

describe("validate", () => {
  it("accepts a name, one way to reach the visitor and a date", () => {
    expect(validate(base).size).toBe(0);
    expect(validate({ ...base, email: "", phone: "+971 50 000 0000" }).size).toBe(0);
  });

  it("flags every missing required field", () => {
    expect([...validate({ ...base, name: " ", email: "", date: "" })].sort()).toEqual(["date", "email", "name", "phone"]);
  });

  it("flags a malformed email even when a phone is given", () => {
    expect([...validate({ ...base, phone: "050", email: "not-an-email" })]).toEqual(["email"]);
  });
});

describe("clean", () => {
  it("trims, strips control characters and keeps newlines in the message", () => {
    const out = clean({ ...base, name: "  Li\u0007na \u0000", message: "Line one\nLine two\u001b" });
    expect(out.name).toBe("Lina");
    expect(out.message).toBe("Line one\nLine two");
  });

  it("caps field lengths", () => {
    const out = clean({ ...base, name: "x".repeat(500), message: "y".repeat(5000) });
    expect(out.name).toHaveLength(200);
    expect(out.message).toHaveLength(2000);
  });
});

describe("submitBooking", () => {
  // the endpoint is read when the module loads: load a fresh copy per test, after the env is stubbed
  beforeEach(() => vi.resetModules());
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("posts JSON to the endpoint when one is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_BOOKING_ENDPOINT", "https://forms.example.test/booking");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    const { submitBooking } = await import("@/lib/booking");
    await expect(submitBooking(base)).resolves.toEqual({ ok: true, via: "endpoint" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://forms.example.test/booking");
    expect(JSON.parse(init.body)).toMatchObject({ name: "Lina", date: "Friday", source: "esprit-website" });
  });

  it("reports failure when the endpoint refuses or the network fails", async () => {
    vi.stubEnv("NEXT_PUBLIC_BOOKING_ENDPOINT", "https://forms.example.test/booking");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce({ ok: false }).mockRejectedValueOnce(new Error("offline")));
    const { submitBooking } = await import("@/lib/booking");
    await expect(submitBooking(base)).resolves.toEqual({ ok: false });
    await expect(submitBooking(base)).resolves.toEqual({ ok: false });
  });

  it("hands off to the visitor's email app when no endpoint is set", async () => {
    vi.stubEnv("NEXT_PUBLIC_BOOKING_ENDPOINT", "");
    const location = { href: "" };
    vi.stubGlobal("window", { location });
    const { submitBooking } = await import("@/lib/booking");
    await expect(submitBooking(base)).resolves.toEqual({ ok: true, via: "email" });
    expect(location.href).toMatch(/^mailto:info@ojasstudio\.co\?subject=/);
    expect(decodeURIComponent(location.href)).toContain("Preferred date: Friday");
  });
});
