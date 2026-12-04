"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { CONTACT } from "@/content/copy";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { submitBooking, validate, type BookingField, type BookingValues } from "@/lib/booking";
import { offset } from "@/motion/tokens";
import { hide, shake, show, startHidden } from "@/motion/ui";

const EMPTY: BookingValues = { name: "", phone: "", email: "", treatment: "", date: "", message: "" };
const REQUIRED: Partial<Record<BookingField, boolean>> = { name: true, date: true };
/** Fields the hint ("Name, a phone or email, and a preferred time are enough") is about. */
const HINTED: Partial<Record<BookingField, boolean>> = { name: true, phone: true, email: true, date: true };
const ORDER: BookingField[] = ["name", "phone", "email", "date"];

/**
 * Booking request form. Motion (motion/ui.ts) owns its feedback: the failing fields shake, the error message slides
 * in, and the form fades out to the confirmation, which fades in and takes focus so keyboard and screen-reader users
 * land on it.
 * Invalid fields carry an icon beside the label as well as a colour, and the error and hint are tied to the fields
 * with aria-describedby. Validation and sending live in lib/booking.ts.
 */
export function BookingForm() {
  const { fields, requiredNote, privacy, submit, success, error } = CONTACT.form;
  const uid = useId();
  const [values, setValues] = useState<BookingValues>(EMPTY);
  const [invalid, setInvalid] = useState<Set<BookingField>>(new Set());
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "sent">("idle");
  const [attempt, setAttempt] = useState(0); // remounts the alert, so it is announced again on every failed send
  const [trap, setTrap] = useState(""); // honeypot: people never see or fill this field
  const form = useRef<HTMLFormElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);

  const idOf = (k: BookingField) => `${uid}-${k}`;
  const noteId = `${uid}-note`;
  const errorId = `${uid}-error`;

  const set = (k: BookingField) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (invalid.has(k)) setInvalid((s) => { const n = new Set(s); n.delete(k); return n; });
  };

  // each failed send: the message slides in again (and, remounted by its key, is announced again)
  useLayoutEffect(() => {
    const el = alert.current;
    if (!el || status !== "error") return;
    startHidden(el, -offset.xs);
    const anim = show(el, { dur: "fast" });
    return () => anim.stop();
  }, [attempt, status]);

  /** Fade the form out, then swap in the confirmation. */
  const finish = async () => {
    if (form.current) await hide(form.current, { y: 0 });
    setStatus("sent");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const bad = validate(values);
    setInvalid(bad);
    if (bad.size) {
      setStatus("error");
      setAttempt((n) => n + 1);
      shake([...bad].flatMap((k) => document.getElementById(idOf(k)) ?? []));
      // move focus to the first failing field, in visual order
      const first = ORDER.find((k) => bad.has(k));
      if (first) document.getElementById(idOf(first))?.focus();
      return;
    }
    if (trap) {
      // a bot filled the hidden field: look successful, send nothing
      await finish();
      return;
    }
    setStatus("sending");
    const result = await submitBooking(values);
    if (result.ok) return finish();
    setAttempt((n) => n + 1);
    setStatus("error");
  };

  const describedBy = (k: BookingField) => [HINTED[k] && noteId, invalid.has(k) && status === "error" && errorId];

  const text = (k: BookingField, opts: { type?: string; autoComplete?: string; span?: boolean } = {}) => (
    <Field id={idOf(k)} label={fields[k].label} invalid={invalid.has(k)} describedBy={describedBy(k)} className={cn(opts.span && "md:col-span-2")}>
      {(control) => (
        <input
          {...control}
          name={k}
          type={opts.type ?? "text"}
          value={values[k]}
          onChange={set(k)}
          placeholder={fields[k].placeholder}
          autoComplete={opts.autoComplete}
          aria-required={REQUIRED[k] || undefined}
        />
      )}
    </Field>
  );

  if (status === "sent") return <Confirmation message={success} />;

  return (
    <form ref={form} noValidate onSubmit={onSubmit} aria-busy={status === "sending" || undefined} className="relative">
      <Card>
        <div className="grid gap-6 md:grid-cols-2">
          {text("name", { autoComplete: "name", span: true })}
          {text("phone", { type: "tel", autoComplete: "tel" })}
          {text("email", { type: "email", autoComplete: "email" })}
          {text("treatment", { span: true })}
          {text("date", { span: true })}
          <Field id={idOf("message")} label={fields.message.label} multiline className="md:col-span-2">
            {(control) => <textarea {...control} name="message" value={values.message} onChange={set("message")} placeholder={fields.message.placeholder} />}
          </Field>
        </div>

        <p id={noteId} className="mt-6 text-[13px] leading-[1.7] text-esprit-muted">{requiredNote}</p>
        <p className="mt-1 text-[13px] leading-[1.7] text-esprit-muted">{privacy}</p>

        {/* honeypot, off-screen and out of the tab order */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${uid}-company`}>Company</label>
          <input id={`${uid}-company`} name="company" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </div>

        {status === "error" && (
          <p key={attempt} ref={alert} id={errorId} role="alert" className="mt-6 text-[14px] text-esprit-error">
            {error}
          </p>
        )}

        <Button type="submit" loading={status === "sending"} className="esprit-roll mt-8">
          <span className="esprit-roll-track">
            <span className="esprit-roll-line">{submit}</span>
            <span aria-hidden className="esprit-roll-line">{submit}</span>
          </span>
        </Button>
      </Card>
    </form>
  );
}

/** The confirmation that replaces the form. It takes focus when it appears, so nobody is left on a vanished button. */
function Confirmation({ message }: { message: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    startHidden(el, offset.sm);
    el.focus();
    const anim = show(el);
    return () => anim.stop();
  }, []);
  return (
    <Card ref={ref} role="status" tabIndex={-1} padding="lg" className="focus:outline-none focus-visible:outline-2 focus-visible:outline-esprit-champagne">
      <p className="m-0 font-display text-[clamp(26px,2.6vw,36px)] leading-[1.25] text-esprit-ivory">{message}</p>
    </Card>
  );
}
