/**
 * Pointer gestures on Motion springs: card tilt, magnetic CTAs, hero line lean. Loaded on demand and only for a
 * fine pointer (see usePointerEffect), so touch devices never download it. Each gesture drives two spring values
 * and writes one CSS transform per frame; a new pointer position redirects the springs mid-flight, keeping their
 * velocity (interruptible, never queued). Every gesture settles to rest under reduced motion.
 */
import { frame, springValue } from "motion";
import { spring, type SpringToken } from "./tokens";
import { prefersReducedMotion } from "./reduced";

function springPair(el: HTMLElement, token: SpringToken, toTransform: (a: number, b: number) => string) {
  const a = springValue<number>(0, spring[token]);
  const b = springValue<number>(0, spring[token]);
  const render = () => {
    el.style.transform = toTransform(a.get(), b.get());
  };
  const schedule = () => frame.render(render);
  const unsubscribe = [a.on("change", schedule), b.on("change", schedule)];
  return {
    set(x: number, y: number) {
      a.set(x);
      b.set(y);
    },
    get: () => [a.get(), b.get()] as const,
    stop() {
      unsubscribe.forEach((u) => u());
      a.destroy();
      b.destroy();
      el.style.transform = "";
    },
  };
}

const translate = (x: number, y: number) => `translate3d(${x}px, ${y}px, 0)`;

/** Card tilts toward the cursor (subtle spring) and a soft light follows it (--hx/--hy, read by .hm-card-glare). */
export function tilt(card: HTMLElement, max = { x: 10, y: 14 }) {
  const p = springPair(card, "subtle", (rx, ry) => `rotateX(${rx}deg) rotateY(${ry}deg)`);
  let at = { x: 0.5, y: 0.5 };
  const glare = () => {
    card.style.setProperty("--hx", `${at.x * 100}%`);
    card.style.setProperty("--hy", `${at.y * 100}%`);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return p.set(0, 0);
    const r = card.getBoundingClientRect();
    at = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    p.set((0.5 - at.y) * max.x, (at.x - 0.5) * max.y);
    frame.render(glare);
  };
  const onLeave = () => p.set(0, 0);
  card.addEventListener("pointermove", onMove);
  card.addEventListener("pointerleave", onLeave);
  return () => {
    card.removeEventListener("pointermove", onMove);
    card.removeEventListener("pointerleave", onLeave);
    p.stop();
  };
}

/** Element leans toward a nearby cursor (responsive spring) and settles back when it leaves. */
export function magnet(el: HTMLElement, { pull = 0.22, reach = 140 } = {}) {
  const p = springPair(el, "responsive", translate);
  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion()) return p.set(0, 0);
    const r = el.getBoundingClientRect();
    const [x, y] = p.get();
    // measure from the resting centre, not the already-pulled one
    const dx = e.clientX - (r.left + r.width / 2 - x);
    const dy = e.clientY - (r.top + r.height / 2 - y);
    const near = Math.hypot(dx, dy) < Math.max(r.width, reach);
    p.set(near ? dx * pull : 0, near ? dy * pull : 0);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    p.stop();
  };
}

/** A headline line leans a few pixels with the cursor across `area` (heavy spring), once `ready()` says so. */
export function lean(line: HTMLElement, area: HTMLElement, depth: number, ready: () => boolean) {
  const p = springPair(line, "heavy", translate);
  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion()) return p.set(0, 0);
    if (!ready()) return;
    p.set((e.clientX / window.innerWidth - 0.5) * depth, (e.clientY / window.innerHeight - 0.5) * 5);
  };
  const onLeave = () => p.set(0, 0);
  area.addEventListener("pointermove", onMove);
  area.addEventListener("pointerleave", onLeave);
  return () => {
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
    p.stop();
  };
}
