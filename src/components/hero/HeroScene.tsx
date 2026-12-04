"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/motion/reduced";
import { cn } from "@/lib/cn";
import { OrbErrorBoundary } from "./OrbErrorBoundary";

const GlassOrb = dynamic(() => import("./GlassOrb"), { ssr: false, loading: () => null });

/** Renderers that draw on the CPU. Chromium does not always flag SwiftShader as a performance caveat, so names count too. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** What the browser can draw the orb with: a real GPU, software rendering (CPU), or nothing at all. */
type WebGLSupport = "gpu" | "software" | "none";

/**
 * Probes WebGL once. Software rendering (SwiftShader, llvmpipe, a blocklisted driver, hardware acceleration off) still
 * runs the live orb, on the low quality tier, so the hero keeps moving on machines Chrome thinks are slow. Only a
 * browser with no WebGL at all gets the still.
 */
function probeWebGL(): WebGLSupport {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return "none";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext(); // release the probe context at once
    return SOFTWARE_RENDERER.test(renderer) ? "software" : "gpu";
  } catch {
    return "none";
  }
}

/** Start the orb when the browser is idle, but no later than this; browsers without idle callbacks wait a moment. */
const IDLE_TIMEOUT_MS = 1200;
const NO_IDLE_DELAY_MS = 300;

/** The visitor asked their browser to save data: the 3D bundle (about 250 KB) is not worth it then. */
const saveData = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/**
 * Positions the 3D layer and decides what to show. The CSS still of the orb always paints first and stays
 * underneath; the live orb (lazy, client only) fades it out once it has drawn real frames. The still is what
 * remains whenever the live orb cannot or should not run:
 *  - prefers-reduced-motion (checked live: switching it on mid-visit unmounts the orb)
 *  - no WebGL at all, or Save-Data (software rendering still gets the live orb, on the lightest tier)
 *  - the orb fails at runtime: an error (OrbErrorBoundary) or a lost GPU context (GlassOrb reports it)
 */
export function HeroScene() {
  const reduced = useReducedMotion();
  const [support, setSupport] = useState<WebGLSupport | null>(null); // null until probed, once the browser is idle
  const wanted = support !== null && support !== "none";
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false); // the live orb has drawn real frames
  const live = wanted && !failed && reduced === false;

  useEffect(() => {
    // lazy-start once the browser is idle, so the 3D bundle never competes with first paint
    if (reduced !== false) return;
    const start = () => setSupport(saveData() ? "none" : probeWebGL());
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: IDLE_TIMEOUT_MS });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(start, NO_IDLE_DELAY_MS);
    return () => clearTimeout(t);
  }, [reduced]);

  // the still comes back whenever the live orb goes away
  useEffect(() => {
    if (!live) setReady(false);
  }, [live]);

  return (
    <div
      aria-hidden
      data-scroll="scene"
      className="pointer-events-none absolute bottom-0 z-[1] right-[-12%] top-[320px] w-[124%] md:right-0 md:top-0 md:w-[var(--esprit-hero-scene)] short:right-0! short:top-[var(--esprit-nav-height)]! short:w-[42%]!"
    >
      <div data-reveal="orb" className="absolute inset-0">
        <div className="absolute inset-0 opacity-[0.92] md:opacity-100">
          {live && (
            <OrbErrorBoundary onError={() => setFailed(true)}>
              <GlassOrb software={support === "software"} onReady={() => setReady(true)} onLost={() => setFailed(true)} />
            </OrbErrorBoundary>
          )}
          <div
            className={cn(
              "hm-orb-still hm-orb-float absolute left-1/2 top-1/2 aspect-square h-[61%] -translate-x-1/2 -translate-y-1/2",
              "transition-opacity duration-(--esprit-dur-narrative) ease-emphasized",
              live && ready ? "opacity-0" : "opacity-100",
            )}
          />
        </div>
      </div>
    </div>
  );
}
