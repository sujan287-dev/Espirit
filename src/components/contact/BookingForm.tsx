"use client";

import { useId, useState } from "react";
import { CONTACT } from "@/content/copy";
import { cn } from "@/lib/cn";
import { submitBooking } from "@/lib/booking";

type Key = keyof typeof CONTACT.form.fields;
type Values = Record<Key, string>;
const EMPTY: Values = { name: "", phone: "", email: "", treatment: "", date: "", message: "" };

/** Rules from copy.md: name, a phone or email, and a preferred date are required. */
function validate(v: Values) {
  const bad = new Set<Key>();
  if (!v.name.trim()) bad.add("name");
  if (!v.phone.trim() && !v.email.trim()) { bad.add("phone"); bad.add("email"); }
  if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) bad.add("email");
  if (!v.date.trim()) bad.add("date");
  return bad;
}

const REQUIRED: Partial<Record<Key, boolean>> = { name: true, date: true };

/** A short horizontal shake on fields that failed (Web Animations API, skipped under reduced motion). */
function shake(ids: string[]) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const id of ids) {
    document.getElementById(id)?.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(0)" }],
      { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }
}

export function BookingForm() {
  const { fields, requiredNote, privacy, submit, success, error } = CONTACT.form;
  const uid = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [invalid, setInvalid] = useState<Set<Key>>(new Set());
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "sent">("idle");
  const [trap, setTrap] = useState(""); // honeypot: people never see or fill this field

  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (invalid.has(k)) setInvalid((s) => { const n = new Set(s); n.delete(k); return n; });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const bad = validate(values);
    setInvalid(bad);
    if (bad.size) {
      setStatus("error");
      shake([...bad].map((k) => `${uid}-${k}`));
      // move focus to the first failing field, in visual order
      const first = (["name", "phone", "email", "date"] as Key[]).find((k) => bad.has(k));
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    if (trap) {
      // a bot filled the hidden field: look successful, send nothing
      setStatus("sent");
      return;
    }
    setStatus("sending");
    const result = await submitBooking(values);
    setStatus(result.ok ? "sent" : "error");
  };

  if (status === "sent") {
    return (
      <div role="status" className="esprit-glass p-[clamp(28px,4vw,48px)]">
        <p className="m-0 font-display text-[clamp(26px,2.6vw,36px)] leading-[1.25] text-esprit-ivory">{success}</p>
      </div>
    );
  }

  const field = (k: Key, opts: { type?: string; multiline?: boolean; autoComplete?: string; span?: boolean } = {}) => {
    const id = `${uid}-${k}`;
    const isBad = invalid.has(k);
    const cls = cn(
      "w-full rounded-[var(--esprit-radius-md)] border bg-[rgba(22,13,18,0.55)] px-4 text-[15px] text-esprit-ivory placeholder:text-esprit-muted/70",
      "transition-[border-color,box-shadow] duration-300 ease-esprit focus:outline-none focus:border-esprit-champagne focus:shadow-[0_0_0_3px_rgba(193,139,114,0.18)]",
      isBad ? "border-[#C9786A] shadow-[0_0_0_3px_rgba(201,120,106,0.16)]" : "border-esprit-line",
      opts.multiline ? "min-h-[132px] py-4 leading-[1.7]" : "h-[54px]",
    );
    return (
      <div className={cn(opts.span && "md:col-span-2")}>
        <label htmlFor={id} className="mb-2 block font-ui text-[12px] font-medium tracking-[0.04em] text-esprit-ivory/85">
          {fields[k].label}
        </label>
        {opts.multiline ? (
          <textarea id={id} name={k} value={values[k]} onChange={set(k)} placeholder={fields[k].placeholder} aria-invalid={isBad || undefined} aria-describedby={isBad ? `${uid}-error` : undefined} className={cls} />
        ) : (
          <input
            id={id}
            name={k}
            type={opts.type ?? "text"}
            value={values[k]}
            onChange={set(k)}
            placeholder={fields[k].placeholder}
            autoComplete={opts.autoComplete}
            aria-required={REQUIRED[k] || undefined}
            aria-invalid={isBad || undefined}
            aria-describedby={isBad ? `${uid}-error` : undefined}
            className={cls}
          />
        )}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={onSubmit} aria-busy={status === "sending" || undefined} className="esprit-glass relative p-[clamp(24px,3.5vw,48px)]">
      <div className="grid gap-6 md:grid-cols-2">
        {field("name", { autoComplete: "name", span: true })}
        {field("phone", { type: "tel", autoComplete: "tel" })}
        {field("email", { type: "email", autoComplete: "email" })}
        {field("treatment", { span: true })}
        {field("date", { span: true })}
        {field("message", { multiline: true, span: true })}
      </div>

      <p className="mt-6 text-[13px] leading-[1.7] text-esprit-muted">{requiredNote}</p>
      <p className="mt-1 text-[13px] leading-[1.7] text-esprit-muted">{privacy}</p>

      {/* honeypot, off-screen and out of the tab order */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-company`}>Company</label>
        <input id={`${uid}-company`} name="company" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </div>

      {status === "error" && (
        <p id={`${uid}-error`} role="alert" className="mt-6 text-[14px] text-[#D9958A]">{error}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="esprit-roll mt-8 inline-flex disabled:cursor-progress disabled:opacity-70 items-center justify-center rounded-[var(--esprit-radius-md)] border border-[rgba(233,216,200,0.45)] bg-esprit-champagne px-[26px] py-[17px] font-ui text-[13px] font-semibold tracking-[0.02em] text-esprit-obsidian shadow-[var(--esprit-shadow-deep)] transition-[transform,box-shadow] duration-300 ease-esprit hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(233,216,200,0.55),0_0_48px_6px_var(--esprit-glow),var(--esprit-shadow-deep)] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--esprit-color-obsidian),0_0_0_3px_var(--esprit-color-ivory)]"
      >
        <span className="esprit-roll-track">
          <span className="esprit-roll-line">{submit}</span>
          <span aria-hidden className="esprit-roll-line">{submit}</span>
        </span>
      </button>
    </form>
  );
}
