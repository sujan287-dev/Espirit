"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshDistortMaterial, MeshTransmissionMaterial, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ORB_MOTION, orbState } from "@/motion/hero";

const CHAMPAGNE = new THREE.Color("#C18B72");
const BURGUNDY = new THREE.Color("#762D43");
/** fills what the glass refracts beyond the backdrop glow, so the rim never samples empty black (black-cherry token) */
const GLASS_BACKDROP = new THREE.Color("#351522");

/**
 * Quality tiers. Low starts on small screens and modest hardware, and is where a high-tier device lands if it cannot
 * hold the frame rate (PerformanceMonitor, once). Software is for WebGL drawn on the CPU (no usable GPU, or hardware
 * acceleration off): the lightest glass and fewer pixels, so the orb still moves without stalling the page. The look
 * is the same; the glass samples less and the spheres and particle field are lighter.
 */
const QUALITY = {
  high: { dpr: [1, 1.75] as [number, number], samples: 6, resolution: 768, segments: 96, particles: 160 },
  low: { dpr: [1, 1.25] as [number, number], samples: 3, resolution: 384, segments: 64, particles: 80 },
  software: { dpr: [0.75, 0.75] as [number, number], samples: 2, resolution: 256, segments: 48, particles: 80 },
};
type Tier = keyof typeof QUALITY;

function initialTier(software: boolean): Tier {
  if (software) return "software";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia("(max-width: 767px)").matches;
  return small || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 ? "low" : "high";
}

/** Seeded so the particle field is identical on every load. */
function seededPositions(count: number, inner: number, outer: number) {
  let s = 11;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = inner + rand() * (outer - inner);
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    out.set([r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) * 0.8, r * Math.sin(phi) * Math.sin(theta)], i * 3);
  }
  return out;
}

/**
 * A soft burgundy-to-champagne glow painted on a plane behind the orb.
 * The HTML gradient is invisible to WebGL, so the glass needs this to have something warm to refract.
 * Alpha falls to zero at the edges, so it melts into the CSS background.
 */
function Backdrop() {
  const texture = useMemo(() => {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    // palette hues only (champagne, burgundy, black-cherry), with more light than the first pass so the orb glows
    g.addColorStop(0, "rgba(193,139,114,0.5)");
    g.addColorStop(0.3, "rgba(118,45,67,0.62)");
    g.addColorStop(0.65, "rgba(53,21,34,0.34)");
    g.addColorStop(1, "rgba(22,13,18,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, 0, -2.5]}>
      <planeGeometry args={[4.6, 4.6]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** Soft additive halo around the core, so it reads as light inside the glass, not a matte ball. */
function CoreGlow() {
  const texture = useMemo(() => {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(246,214,190,0.98)");
    g.addColorStop(0.25, "rgba(193,139,114,0.62)");
    g.addColorStop(1, "rgba(193,139,114,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite scale={1.5}>
      <spriteMaterial map={texture} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
}

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => seededPositions(count, 1.15, 1.95), [count]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y -= dt * 0.02; // drifts against the shell, very slowly
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color="#E9C9B4" transparent opacity={0.85} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function Sculpture({ tier }: { tier: Tier }) {
  const q = QUALITY[tier];
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const tilt = useRef(new THREE.Vector2());

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const { intro, scroll, idle } = orbState;

    // load: scale 0.65 → 1 (GSAP drives orbState.intro 0 → 1); scroll: rise + shrink
    g.scale.setScalar(
      THREE.MathUtils.lerp(ORB_MOTION.introScaleFrom, 1, intro) * THREE.MathUtils.lerp(1, ORB_MOTION.scrollScaleTo, scroll),
    );
    const float = Math.sin((t / ORB_MOTION.floatPeriod) * Math.PI * 2) * ORB_MOTION.floatAmplitude * idle;
    g.position.y = float + scroll * ORB_MOTION.scrollLift;

    // one slow full turn every ~22s, never a fast spin
    if (shell.current) shell.current.rotation.y += (dt * Math.PI * 2) / ORB_MOTION.rotationPeriod;
    // damped pointer tilt
    tilt.current.x = THREE.MathUtils.damp(tilt.current.x, state.pointer.y * ORB_MOTION.pointerTilt, ORB_MOTION.pointerDamping, dt);
    tilt.current.y = THREE.MathUtils.damp(tilt.current.y, state.pointer.x * ORB_MOTION.pointerTilt, ORB_MOTION.pointerDamping, dt);
    // scroll turns the sculpture a further half turn while the hero scrolls away
    g.rotation.set(-tilt.current.x, tilt.current.y + scroll * Math.PI * 0.6, 0);
  });

  return (
    <group ref={group}>
      {/* thick refractive outer shell */}
      <mesh ref={shell}>
        <sphereGeometry args={[1, q.segments, q.segments]} />
        <MeshTransmissionMaterial
          key={tier}
          background={GLASS_BACKDROP}
          samples={q.samples}
          resolution={q.resolution}
          thickness={0.22}
          roughness={0}
          ior={1.22}
          chromaticAberration={0.06}
          anisotropy={0.1}
          distortion={0.03}
          distortionScale={0.2}
          temporalDistortion={0.03}
          clearcoat={1}
          clearcoatRoughness={0}
          envMapIntensity={1.6}
          color="#FFFFFF"
        />
      </mesh>
      {/* smaller glowing champagne core, suspended in the centre */}
      <mesh>
        <sphereGeometry args={[0.36, q.segments, q.segments]} />
        {/* slow surface wobble so the core reads as suspended liquid */}
        <MeshDistortMaterial color={CHAMPAGNE} emissive={CHAMPAGNE} emissiveIntensity={1.35} roughness={0.12} metalness={0.55} distort={0.22} speed={0.8} />
      </mesh>
      <CoreGlow />
      <pointLight color={CHAMPAGNE} intensity={3.4} distance={4.5} decay={2} />
    </group>
  );
}

/** Reports readiness once real frames have rendered, so the still image can hand over. */
function FrameGate({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) onReady();
  });
  return null;
}

type Props = {
  /** real frames have rendered: the still can fade out */
  onReady: () => void;
  /** the GPU dropped the WebGL context (driver reset, memory pressure): fall back to the still */
  onLost: () => void;
  /** WebGL is software-rendered (no usable GPU, or hardware acceleration off): use the software tier */
  software?: boolean;
};

/**
 * Live orb. Never mounted under prefers-reduced-motion, without WebGL, or with Save-Data (HeroScene shows the CSS
 * still instead). Software-rendered WebGL gets it too, on the software tier, so the hero still moves there. Owns its render loop: continuous motion is read from orbState in useFrame through refs, so no
 * React state changes per frame. The only state here is visibility and the quality tier, each changing rarely.
 */
export default function GlassOrb({ onReady, onLost, software = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [tier, setTier] = useState<Tier>(() => initialTier(software));

  // stop rendering entirely once the hero is off screen (GPU budget)
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        dpr={QUALITY[tier].dpr}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 5.2], fov: 35 }}
        // no failIfMajorPerformanceCaveat: Chrome sets that caveat on many working Windows GPUs, and the orb then never started
        gl={{ antialias: !software, alpha: true, powerPreference: "default" }}
        onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost, { once: true })}
      >
        {/* below 45 fps for a sustained stretch: drop to the low tier, once (never back up, so it cannot flip-flop) */}
        <PerformanceMonitor bounds={(hz) => [45, hz > 90 ? 90 : 60]} onDecline={() => setTier((t) => (t === "high" ? "low" : t))} />
        <ambientLight intensity={0.6} color="#5B3540" />
        <directionalLight position={[-3, 3, 4]} intensity={2.2} color="#F1C9B1" />
        <pointLight position={[2.5, -1.5, -2]} intensity={8} color={BURGUNDY} distance={8} />
        {/* studio softboxes only feed reflections; no HDR file to download */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#2a111c"]} />
          <Lightformer form="circle" intensity={4.2} color="#F6EEE7" position={[-3, 3, 4]} scale={2.4} />
          <Lightformer form="ring" intensity={1.4} color="#E9D8C8" position={[0, 0, -5]} scale={7} />
          <Lightformer form="rect" intensity={1.8} color="#C18B72" position={[4, -1, 2]} scale={[1, 3, 1]} />
          <Lightformer form="rect" intensity={2.2} color="#762D43" position={[0, -4, -2]} scale={[8, 2, 1]} />
        </Environment>
        <Backdrop />
        <Sculpture tier={tier} />
        <Particles key={tier} count={QUALITY[tier].particles} />
        <FrameGate onReady={onReady} />
      </Canvas>
    </div>
  );
}
