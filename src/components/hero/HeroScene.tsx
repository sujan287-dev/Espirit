"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/animations";

const GlassOrb = dynamic(() => import("./GlassOrb"), { ssr: false, loading: () => null });

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Positions the 3D layer and decides what to show:
 * WebGL available and motion allowed → live orb (lazy, client only); otherwise → CSS still of the same orb.
 * The still is also what paints first, so there is never an empty hero.
 */
export function HeroScene() {
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false); // WebGL has drawn real frames

  useEffect(() => {
    // lazy-start once the browser is idle, so the 3D bundle never blocks first paint
    // reduced motion → keep the still render: no WebGL, no GPU cost, no movement
    if (prefersReducedMotion()) return;
    const start = () => setLive(webglAvailable());
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(start, 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      aria-hidden
      data-scroll="scene"
      className="pointer-events-none absolute z-[1] right-[-12%] top-[292px] h-[560px] w-[124%] md:right-0 md:top-0 md:h-full md:w-[var(--esprit-hero-scene)]"
    >
      <div data-reveal="orb" className="absolute inset-0">
      <div className="absolute inset-0 opacity-[0.92] md:opacity-100">
      {live && <GlassOrb onReady={() => setReady(true)} />}
      {/* CSS-painted orb: paints first and is the permanent no-WebGL / reduced-motion still; fades out once the live orb has drawn */}
      <div
        className={`hm-orb-still absolute left-1/2 top-1/2 aspect-square w-[min(66vh,70%)] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-[1200ms] ease-esprit ${ready ? "opacity-0" : "opacity-100"}`}
      />
      </div>
      </div>
    </div>
  );
}
