"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshDistortMaterial, MeshTransmissionMaterial } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ORB_MOTION, orbState } from "@/lib/animations";

const CHAMPAGNE = new THREE.Color("#C18B72");
const BURGUNDY = new THREE.Color("#762D43");
/** fills what the glass refracts beyond the backdrop glow, so the rim never samples empty black */
const GLASS_BACKDROP = new THREE.Color("#2A111C");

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
    g.addColorStop(0, "rgba(193,139,114,0.22)");
    g.addColorStop(0.3, "rgba(118,45,67,0.32)");
    g.addColorStop(0.65, "rgba(53,21,34,0.25)");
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
    g.addColorStop(0, "rgba(246,214,190,0.9)");
    g.addColorStop(0.25, "rgba(193,139,114,0.45)");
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
      <pointsMaterial size={0.018} color="#E9C9B4" transparent opacity={0.7} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function Sculpture({ mobile }: { mobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const tilt = useRef(new THREE.Vector2());
  const segments = mobile ? 64 : 96;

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
    g.rotation.set(-tilt.current.x, tilt.current.y, 0);
  });

  return (
    <group ref={group}>
      {/* thick refractive outer shell */}
      <mesh ref={shell}>
        <sphereGeometry args={[1, segments, segments]} />
        <MeshTransmissionMaterial
          background={GLASS_BACKDROP}
          samples={mobile ? 4 : 6}
          resolution={mobile ? 384 : 768}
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
        <sphereGeometry args={[0.36, segments, segments]} />
        {/* slow surface wobble so the core reads as suspended liquid */}
        <MeshDistortMaterial color={CHAMPAGNE} emissive={CHAMPAGNE} emissiveIntensity={0.9} roughness={0.12} metalness={0.55} distort={0.22} speed={0.8} />
      </mesh>
      <CoreGlow />
      <pointLight color={CHAMPAGNE} intensity={2.2} distance={3.5} decay={2} />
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

/** Live orb. Never mounted under prefers-reduced-motion (HeroScene shows the still instead). */
export default function GlassOrb({ onReady }: { onReady: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // stop rendering entirely once the hero is off screen (GPU budget)
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Phones keep the same glass, motion and scroll lift. The buffers are smaller
  // because a 768px transmission map at 1.75 DPR is what drops frames on Safari.
  const mobile = typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        dpr={mobile ? [1, 1.25] : [1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 5.2], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: mobile ? "default" : "high-performance" }}
      >
        <ambientLight intensity={0.25} color="#5B3540" />
        <directionalLight position={[-3, 3, 4]} intensity={1.4} color="#F1C9B1" />
        <pointLight position={[2.5, -1.5, -2]} intensity={6} color={BURGUNDY} distance={8} />
        {/* studio softboxes only feed reflections; no HDR file to download */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#1a0c13"]} />
          <Lightformer form="circle" intensity={3} color="#F6EEE7" position={[-3, 3, 4]} scale={2.2} />
          <Lightformer form="ring" intensity={0.9} color="#E9D8C8" position={[0, 0, -5]} scale={7} />
          <Lightformer form="rect" intensity={1.2} color="#C18B72" position={[4, -1, 2]} scale={[1, 3, 1]} />
          <Lightformer form="rect" intensity={1.6} color="#762D43" position={[0, -4, -2]} scale={[8, 2, 1]} />
        </Environment>
        <Backdrop />
        <Sculpture mobile={mobile} />
        <Particles count={mobile ? 80 : 160} />
        <FrameGate onReady={onReady} />
      </Canvas>
    </div>
  );
}
