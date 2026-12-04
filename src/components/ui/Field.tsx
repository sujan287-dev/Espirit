import { cn } from "@/lib/cn";

type ControlProps = {
  id: string;
  className: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

type FieldProps = {
  id: string;
  label: string;
  /** shows the invalid icon beside the label and the error outline, and sets aria-invalid */
  invalid?: boolean;
  /** ids of hint and error text that describe this field; falsy entries are skipped */
  describedBy?: Array<string | false | undefined>;
  multiline?: boolean;
  className?: string;
  /** renders the input or textarea with the props it needs */
  children: (control: ControlProps) => React.ReactNode;
};

/**
 * One form field: visible label, the control, and its states.
 *  focus    champagne border plus a soft champagne ring (keyboard and pointer alike)
 *  invalid  an icon beside the label (so the cue is not colour alone), error outline, aria-invalid, and the error
 *           message joined to aria-describedby
 * Text is 16px so phones do not zoom in when the field is focused.
 */
export function Field({ id, label, invalid = false, describedBy = [], multiline = false, className, children }: FieldProps) {
  const describe = describedBy.filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-center gap-2 font-ui text-[12px] font-medium tracking-[0.04em] text-esprit-ivory/85">
        {label}
        {invalid && <InvalidIcon />}
      </label>
      {children({
        id,
        "aria-invalid": invalid || undefined,
        "aria-describedby": describe,
        className: cn(
          "w-full rounded-[var(--esprit-radius-md)] border bg-[rgba(22,13,18,0.55)] px-4 text-base text-esprit-ivory placeholder:text-esprit-muted/70",
          "transition-[border-color,box-shadow] duration-(--esprit-dur-base) ease-standard",
          "focus:outline-none focus:border-esprit-champagne focus:shadow-[0_0_0_3px_rgba(193,139,114,0.18)]",
          invalid ? "border-esprit-error-line shadow-[0_0_0_3px_rgba(201,120,106,0.16)]" : "border-esprit-line",
          multiline ? "min-h-[132px] py-4 leading-[1.7]" : "h-[54px]",
        ),
      })}
    </div>
  );
}

function InvalidIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-esprit-error" data-invalid-icon>
      <circle cx="8" cy="8" r="6.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.6v4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11.3" r="0.95" fill="currentColor" />
    </svg>
  );
}
