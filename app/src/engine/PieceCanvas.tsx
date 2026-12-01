"use client";

/**
 * Real-time parametric preview. Transparent canvas so the piece sits on the page "paper".
 * No external assets: the studio lighting environment is generated procedurally.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, MeshRefractionMaterial, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { DesignSpec } from "@/lib/types";
import { METALS, STONES } from "@/lib/types";
import { buildPiece, type BuiltPiece } from "./pieces";

export type ViewName = "hero" | "front" | "side" | "top" | "macro";

function studioScene() {
  const s = new THREE.Scene();
  // gradient dome
  const dome = new THREE.SphereGeometry(50, 32, 16);
  const col: number[] = [];
  const p = dome.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 50;
    const v = y > 0 ? 0.2 + 0.55 * y : 0.2 + 0.14 * y;
    col.push(v * 1.02, v, v * 0.96);
  }
  dome.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (w: number, h: number, pos: [number, number, number], intensity: number, tint = [1, 1, 1]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint[0] * intensity, tint[1] * intensity, tint[2] * intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel(26, 18, [-18, 26, 14], 9, [1, 0.97, 0.92]); // key softbox
  panel(8, 34, [30, 8, 6], 5, [0.95, 0.98, 1]); // strip right
  panel(30, 6, [0, 10, -32], 7); // rim
  panel(14, 14, [8, -24, 18], 1.6, [1, 0.95, 0.9]); // bounce
  panel(5, 5, [14, 30, 20], 22); // sparkle point
  panel(4, 4, [-26, 6, 22], 16);
  // black flags for contrast
  panel(18, 30, [-34, 0, -8], 0.01);
  panel(22, 10, [14, 34, -10], 0.01);
  return s;
}

/** High-contrast environment used only inside gemstones: many small sources on a dark dome. */
function sparkleScene() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.42, 0.44), side: THREE.BackSide })));
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const u = rnd() * Math.PI * 2;
    const v = Math.acos(1 - rnd() * 1.5);
    const r = 40;
    const size = 2 + rnd() * 9;
    const k = rnd() < 0.3 ? 0.02 : 4 + rnd() * 24;
    const warm = rnd();
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size * (0.4 + rnd())),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(k * (1 + warm * 0.06), k, k * (1.06 - warm * 0.1)), side: THREE.DoubleSide }),
    );
    m.position.set(Math.sin(v) * Math.cos(u) * r, Math.cos(v) * r, Math.sin(v) * Math.sin(u) * r);
    m.lookAt(0, 0, 0);
    s.add(m);
  }
  const big = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 7, 7), side: THREE.DoubleSide }));
  big.position.set(-10, 38, 10);
  big.lookAt(0, 0, 0);
  s.add(big);
  return s;
}

function useStudio() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const env = useMemo(() => {
    const s = studioScene();
    const rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const cam = new THREE.CubeCamera(0.1, 200, rt);
    cam.update(gl, sparkleScene());
    const pm = new THREE.PMREMGenerator(gl);
    const pmrem = pm.fromScene(s, 0.02).texture;
    pm.dispose();
    return { cube: rt.texture, pmrem };
  }, [gl]);
  useEffect(() => {
    scene.environment = env.pmrem;
    return () => {
      scene.environment = null;
    };
  }, [scene, env]);
  return env.cube;
}

function viewDir(view: ViewName, hero: [number, number, number]): THREE.Vector3 {
  switch (view) {
    case "front":
      return new THREE.Vector3(0, 0.02, 1);
    case "side":
      return new THREE.Vector3(1, 0.04, 0.02);
    case "top":
      return new THREE.Vector3(0, 1, 0.02);
    default:
      return new THREE.Vector3(...hero);
  }
}

function Rig({ piece, view, controls }: { piece: BuiltPiece; view: ViewName; controls: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const target = useRef(new THREE.Vector3());
  const goal = useRef(new THREE.Vector3());
  const first = useRef(true);
  const moving = useRef(0);
  const ctl = useRef<{ target: THREE.Vector3; update: () => void } | null>(null);

  useEffect(() => {
    const f = view === "macro" ? piece.macro : piece.focus;
    const aspect = size.width / Math.max(1, size.height);
    const fov = (camera.fov * Math.PI) / 180;
    const fit = f.radius / Math.sin(fov / 2) / Math.min(1, aspect * 0.98);
    const dir = viewDir(view, piece.hero).normalize();
    target.current.set(...f.center);
    goal.current.copy(target.current).addScaledVector(dir, fit * 1.04);
    camera.near = fit * 0.05;
    camera.far = fit * 12;
    camera.updateProjectionMatrix();
    const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first.current || !controls || still) {
      camera.position.copy(goal.current);
      camera.lookAt(target.current);
      ctl.current?.target.copy(target.current);
      first.current = false;
    }
    moving.current = controls && !still ? 50 : 0;
    invalidate();
  }, [piece, view, size.width, size.height, camera, invalidate, controls]);

  useFrame(() => {
    if (moving.current > 0) {
      moving.current--;
      camera.position.lerp(goal.current, 0.14);
      if (ctl.current) {
        ctl.current.target.lerp(target.current, 0.2);
        ctl.current.update();
      } else camera.lookAt(target.current);
      invalidate();
    }
  });
  if (!controls) return null;
  return (
    <OrbitControls
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ctl as any}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.08}
      onStart={() => (moving.current = 0)}
    />
  );
}

function Piece({ piece, spec, quality }: { piece: BuiltPiece; spec: DesignSpec; quality: "high" | "fast" }) {
  const cube = useStudio();
  const metal = METALS[spec.metal];
  const satin = spec.finish === "satin";
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
    const t = setTimeout(() => invalidate(), 120);
    return () => clearTimeout(t);
  }, [piece, spec.metal, spec.finish, invalidate]);
  useEffect(
    () => () => {
      piece.metal.dispose();
      piece.gems.forEach((g) => g.geo.dispose());
    },
    [piece],
  );
  return (
    <group>
      <mesh geometry={piece.metal}>
        <meshStandardMaterial color={metal.color} metalness={1} roughness={satin ? 0.36 : 0.11} envMapIntensity={satin ? 1.15 : 1.25} />
      </mesh>
      {piece.gems.map((g, i) => {
        const st = STONES[g.kind];
        const diamond = g.kind.startsWith("diamond");
        return g.big && quality === "high" ? (
          <mesh key={i + g.kind} geometry={g.geo}>
            <MeshRefractionMaterial
              envMap={cube}
              bounces={diamond ? 4 : 2}
              ior={st.ior}
              fresnel={diamond ? 0.7 : 0.5}
              aberrationStrength={diamond ? 0.02 : 0.004}
              color={st.color}
              fastChroma
              toneMapped={false}
            />
          </mesh>
        ) : (
          <mesh key={i + g.kind} geometry={g.geo}>
            <meshPhysicalMaterial
              color={diamond ? "#ffffff" : st.color}
              metalness={diamond ? 0.9 : 0.35}
              roughness={0.02}
              envMapIntensity={diamond ? 2.6 : 2}
              flatShading
            />
          </mesh>
        );
      })}
    </group>
  );
}

function Ready({ onReady }: { onReady?: () => void }) {
  const n = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useFrame(() => {
    n.current++;
    if (n.current < 6) invalidate();
    if (n.current === 6) onReady?.();
  });
  return null;
}

export default function PieceCanvas({
  spec,
  view = "hero",
  controls = false,
  shadow = true,
  quality = "high",
  onReady,
  className,
}: {
  spec: DesignSpec;
  view?: ViewName;
  controls?: boolean;
  shadow?: boolean;
  quality?: "high" | "fast";
  onReady?: () => void;
  className?: string;
}) {
  const key = JSON.stringify({ ...spec, metal: undefined, finish: undefined });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const piece = useMemo(() => buildPiece(spec), [key]);
  return (
    <Canvas
      className={className}
      frameloop="demand"
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      camera={{ fov: 24, position: [0, 0, 80] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
        gl.setClearColor(0x000000, 0);
      }}
    >
      <Rig piece={piece} view={view} controls={controls} />
      <Piece piece={piece} spec={spec} quality={quality} />
      {shadow && view !== "top" && (
        <ContactShadows
          position={[0, piece.floorY - piece.focus.radius * 0.04, 0]}
          scale={piece.focus.radius * 5}
          far={piece.focus.radius * 2.2}
          blur={2.4}
          opacity={0.42}
          resolution={512}
          frames={1}
          key={key}
        />
      )}
      <Ready onReady={onReady} />
    </Canvas>
  );
}
