"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/animations";

const GlassOrb = dynamic(() => import("./GlassOrb"), { ssr: false, loading: () => null });

const FALLBACK_SRC = "/images/esprit-orb-fallback.jpg"; // AI still of the same orb (GenerateImage)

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
 * WebGL available and motion allowed → live orb (lazy, client only); otherwise → still render of the same orb.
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
      className="pointer-events-none absolute inset-0 z-[1] max-md:landscape:top-[var(--esprit-nav-height)]"
    >
      <div data-reveal="orb" className="absolute inset-0">
      <div className="absolute inset-0 opacity-[0.92] md:opacity-100">
      <div className="absolute inset-[15%] rounded-full bg-[radial-gradient(circle,rgba(193,139,114,0.2),rgba(118,45,67,0.18)_40%,transparent_70%)] blur-[10px]" />
      {live && <GlassOrb onReady={() => setReady(true)} />}
      {/* still image paints first and stays as the no-WebGL fallback; fades out once the live orb has drawn */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={FALLBACK_SRC}
        alt=""
        width={1024}
        height={1024}
        fetchPriority="high"
        className={`absolute left-1/2 top-1/2 aspect-square h-[86%] w-auto max-w-[92%] -translate-x-1/2 -translate-y-1/2 object-cover mix-blend-lighten transition-opacity duration-[1200ms] ease-esprit [mask-image:radial-gradient(circle,#000_44%,transparent_69%)] md:h-auto md:max-w-none md:w-[min(88vh,96%)] ${ready ? "opacity-0" : "opacity-100"}`}
      />
      </div>
      </div>
    </div>
  );
}
