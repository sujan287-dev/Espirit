/**
 * The one place a booking request leaves the site. BookingForm only calls submitBooking().
 *
 * Transport is chosen by environment, so the decision can be made at launch without touching the form:
 *   NEXT_PUBLIC_BOOKING_ENDPOINT set   → POST JSON to it (Formspree form URL, an n8n/Make webhook,
 *                                        or a future /api/book route that sends email via Resend)
 *   not set                            → hand off to the visitor's email app with the request pre-filled,
 *                                        addressed to the published inbox, so no request is lost
 *
 * See LAUNCH.md: a real endpoint should be set before launch.
 */

export type BookingValues = {
  name: string;
  phone: string;
  email: string;
  treatment: string;
  date: string;
  message: string;
};

export type BookingField = keyof BookingValues;

export type BookingResult = { ok: true; via: "endpoint" | "email" } | { ok: false };

/** Published inbox (copy.ts › CONTACT). Not an invented address. */
const INBOX = "info@ojasstudio.co";
const ENDPOINT = process.env.NEXT_PUBLIC_BOOKING_ENDPOINT?.trim() || "";
const TIMEOUT_MS = 15_000;

const LABELS: Record<keyof BookingValues, string> = {
  name: "Name",
  phone: "Phone",
  email: "Email",
  treatment: "Preferred treatment",
  date: "Preferred date",
  message: "Message",
};

/**
 * Rules from copy.md: a name, a phone or an email (a valid one, if given), and a preferred date.
 * Returns the fields that fail; empty means the request can go.
 */
export function validate(v: BookingValues): Set<BookingField> {
  const bad = new Set<BookingField>();
  if (!v.name.trim()) bad.add("name");
  if (!v.phone.trim() && !v.email.trim()) {
    bad.add("phone");
    bad.add("email");
  }
  if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) bad.add("email");
  if (!v.date.trim()) bad.add("date");
  return bad;
}

/** Trims every field, caps its length and strips control characters (newlines stay in the message). */
export function clean(values: BookingValues): BookingValues {
  const out = {} as BookingValues;
  for (const k of Object.keys(LABELS) as (keyof BookingValues)[]) {
    out[k] = String(values[k] ?? "")
      .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
      .trim()
      .slice(0, k === "message" ? 2000 : 200);
  }
  return out;
}

async function postToEndpoint(values: BookingValues): Promise<BookingResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...values, source: "esprit-website", _subject: `Booking request: ${values.name}` }),
      signal: controller.signal,
    });
    return res.ok ? { ok: true, via: "endpoint" } : { ok: false };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

function handOffToEmail(values: BookingValues): BookingResult {
  const body = (Object.keys(LABELS) as (keyof BookingValues)[])
    .filter((k) => values[k])
    .map((k) => `${LABELS[k]}: ${values[k]}`)
    .join("\n");
  const href = `mailto:${INBOX}?subject=${encodeURIComponent(`Booking request: ${values.name}`)}&body=${encodeURIComponent(body)}`;
  window.location.href = href;
  return { ok: true, via: "email" };
}

export async function submitBooking(values: BookingValues): Promise<BookingResult> {
  const v = clean(values);
  return ENDPOINT ? postToEndpoint(v) : handOffToEmail(v);
}
