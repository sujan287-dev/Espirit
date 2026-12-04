"use client";

import { useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { duration, durationMs, easing, spring, type DurationToken, type EasingToken, type SpringToken } from "@/motion/tokens";

const TRACK = 220; // px the demo dot travels

/**
 * Press a row to send its dot across; press again to bring it back. Interrupt mid-way to feel the spring.
 * (Dev page only, so it uses the full `motion` component; the site itself uses motion/ui.ts and motion/pointer.ts.)
 */
export function MotionDemos() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const flip = (k: string) => setOn((s) => ({ ...s, [k]: !s[k] }));

  const row = (key: string, label: string, transition: object) => (
    <li key={key}>
      <button
        type="button"
        onClick={() => flip(key)}
        className="flex w-full items-center gap-4 rounded-[var(--esprit-radius-md)] border border-esprit-line px-4 py-3 text-left font-ui text-[13px] text-esprit-ivory hover:border-esprit-champagne"
      >
        <span className="w-48 shrink-0">{label}</span>
        <span className="relative h-2 flex-1 rounded-full bg-[rgba(233,216,200,0.08)]" style={{ maxWidth: TRACK + 16 }}>
          <motion.span
            className="absolute left-0 top-1/2 -mt-2 block h-4 w-4 rounded-full bg-esprit-champagne"
            animate={{ x: on[key] ? TRACK : 0 }}
            transition={transition}
          />
        </span>
      </button>
    </li>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-10 lg:grid-cols-3">
        <div>
          <h3 className="m-0 mb-4 font-ui text-[12px] font-medium uppercase tracking-[0.12em] text-esprit-muted">Durations (emphasized)</h3>
          <ul className="m-0 grid list-none gap-2 p-0">
            {(Object.keys(duration) as DurationToken[]).map((k) =>
              row(`d-${k}`, `${k} · ${durationMs[k]}ms`, { duration: duration[k], ease: easing.emphasized }),
            )}
          </ul>
        </div>
        <div>
          <h3 className="m-0 mb-4 font-ui text-[12px] font-medium uppercase tracking-[0.12em] text-esprit-muted">Easings (slow)</h3>
          <ul className="m-0 grid list-none gap-2 p-0">
            {(Object.keys(easing) as EasingToken[]).map((k) => row(`e-${k}`, k, { duration: duration.slow, ease: easing[k] }))}
          </ul>
        </div>
        <div>
          <h3 className="m-0 mb-4 font-ui text-[12px] font-medium uppercase tracking-[0.12em] text-esprit-muted">Springs</h3>
          <ul className="m-0 grid list-none gap-2 p-0">
            {(Object.keys(spring) as SpringToken[]).map((k) => row(`s-${k}`, k, { type: "spring", ...spring[k] }))}
          </ul>
        </div>
      </div>
    </MotionConfig>
  );
}
