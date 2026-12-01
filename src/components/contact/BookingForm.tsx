"use client";

import { useId, useState } from "react";
import { CONTACT } from "@/content/copy";
import { cn } from "@/lib/cn";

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

export function BookingForm() {
  const { fields, requiredNote, privacy, submit, success, error } = CONTACT.form;
  const uid = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [invalid, setInvalid] = useState<Set<Key>>(new Set());
  const [status, setStatus] = useState<"idle" | "error" | "sent">("idle");

  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (invalid.has(k)) setInvalid((s) => { const n = new Set(s); n.delete(k); return n; });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bad = validate(values);
    setInvalid(bad);
    if (bad.size) { setStatus("error"); return; }
    // TODO(wiring): send to the booking inbox / CRM. No endpoint has been provided yet.
    setStatus("sent");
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
          <textarea id={id} name={k} value={values[k]} onChange={set(k)} placeholder={fields[k].placeholder} aria-invalid={isBad || undefined} className={cls} />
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
            className={cls}
          />
        )}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={onSubmit} className="esprit-glass p-[clamp(24px,3.5vw,48px)]">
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

      {status === "error" && (
        <p role="alert" className="mt-6 text-[14px] text-[#D9958A]">{error}</p>
      )}

      <button
        type="submit"
        className="mt-8 inline-flex items-center justify-center rounded-[var(--esprit-radius-md)] border border-[rgba(233,216,200,0.45)] bg-esprit-champagne px-[26px] py-[17px] font-ui text-[13px] font-semibold tracking-[0.02em] text-esprit-obsidian shadow-[var(--esprit-shadow-deep)] transition-[transform,box-shadow] duration-300 ease-esprit hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(233,216,200,0.55),0_0_48px_6px_var(--esprit-glow),var(--esprit-shadow-deep)] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--esprit-color-obsidian),0_0_0_3px_var(--esprit-color-ivory)]"
      >
        {submit}
      </button>
    </form>
  );
}
