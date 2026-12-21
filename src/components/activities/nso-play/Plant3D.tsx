"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Stage3D } from "../kit/Stage3D";
import { Label3D, cursor } from "../imo6a-play/three";
import { Studio } from "../igko_g6_scitech-play/kit";
import { C } from "./Shell";
import { CameraFit, useReducedMotion } from "./Board3D";

/**
 * 3D plants for the NSO figure questions: a plant in a soil block cut away to show its
 * roots, and a tree whose trunk can be sawn to show the rings. Parts the student taps
 * turn blue; nothing marks a part as right.
 */

type V3 = [number, number, number];
export type Part = "Root" | "Stem" | "Leaf" | "Flower" | "Fruit";

const LEAF = "#4E8A43";
const STEM = "#5E7F3A";
const ROOT = "#9A7A4A";
const SOIL = "#B89770";

function hover(disabled: boolean) {
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (!disabled) cursor(true);
    },
    onPointerOut: () => cursor(false),
  };
}

function Tube({ from, to, r, color }: { from: V3; to: V3; r: number; color: string }) {
  const { mid, len, quat } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const d = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return { mid: a.add(b).multiplyScalar(0.5), len: d.length(), quat: q };
  }, [from, to]);
  return (
    <mesh position={mid} quaternion={quat} castShadow>
      <cylinderGeometry args={[r * 0.75, r, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
}

const ROOTS: [V3, V3][] = [
  [[0, 0, 0], [0, -0.9, 0]],
  [[0, -0.25, 0], [-0.55, -0.85, 0.1]],
  [[0, -0.35, 0], [0.6, -0.95, -0.1]],
  [[-0.35, -0.6, 0.05], [-0.7, -1.2, 0]],
  [[0.4, -0.7, -0.05], [0.75, -1.25, 0.1]],
  [[0, -0.9, 0], [-0.1, -1.35, 0]],
];
const LEAVES: [number, number][] = [
  [-1, 0.55],
  [1, 0.95],
  [-1, 1.35],
  [1, 1.75],
];

export function Plant3D({
  picked,
  onPart,
  fruit = false,
  flags = [],
  onFlag,
  active = false,
  readOnly,
  badge = "3D plant · tap a part",
}: {
  /** The part the student chose, drawn in blue. */
  picked?: string;
  onPart?: (p: Part) => void;
  /** Chilli fruits hanging from the branches. */
  fruit?: boolean;
  /** Letter flags pointing at parts, with the name the student gave each. */
  flags?: { letter: string; part: Part; name?: string }[];
  onFlag?: (letter: string) => void;
  /** A card is held, so the flags invite a tap. */
  active?: boolean;
  readOnly?: boolean;
  badge?: string;
}) {
  const reduced = useReducedMotion();
  const ro = !!readOnly;
  const col = (p: Part, base: string) => (picked === p ? C.blue : base);
  const tap = (p: Part) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!ro && onPart) onPart(p);
  };
  const can = !ro && !!onPart;
  const where: Record<Part, V3> = { Flower: [0, 2.45, 0], Leaf: [0.55, 1.75, 0], Stem: [0, 1.1, 0], Root: [0.4, -0.8, 0], Fruit: [0.75, 1.3, 0] };

  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 3, 8], fov: 40 }}
      target={[0.4, 0.55, 0]}
      height="clamp(300px, 36vw, 440px)"
      background="#F4F7FB"
      readOnly={ro}
      badge={badge}
      lighting="studio"
      orbit={{ minDistance: 3, maxDistance: 14, maxPolarAngle: 1.6 }}
    >
      <CameraFit width={5.6} depth={5.4} target={[0.4, 0.55, 0]} reduced={reduced} elev={0.22} />
      <Studio shadowY={0} shadowScale={10} shadowOpacity={0.25} intensity={1.6} shadows={false} />
      {/* Soil, cut away at the front so the roots show. */}
      <mesh position={[0, -0.75, -0.2]} receiveShadow>
        <boxGeometry args={[3.4, 1.5, 0.9]} />
        <meshStandardMaterial color={SOIL} roughness={1} transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, -0.2]}>
        <boxGeometry args={[3.42, 0.03, 0.92]} />
        <meshStandardMaterial color="#7A5C3A" roughness={1} />
      </mesh>
      <group onClick={tap("Root")} {...hover(!can)}>
        {ROOTS.map(([a, b], i) => (
          <Tube key={i} from={a} to={b} r={i ? 0.035 : 0.05} color={col("Root", ROOT)} />
        ))}
      </group>
      <Sway reduced={reduced}>
        <group onClick={tap("Stem")} {...hover(!can)}>
          <Tube from={[0, 0, 0]} to={[0, 2.3, 0]} r={0.08} color={col("Stem", STEM)} />
          {fruit && (
            <>
              <Tube from={[0, 1.4, 0]} to={[0.75, 1.75, 0]} r={0.04} color={col("Stem", STEM)} />
              <Tube from={[0, 1.0, 0]} to={[-0.7, 1.3, 0]} r={0.04} color={col("Stem", STEM)} />
            </>
          )}
        </group>
        <group onClick={tap("Leaf")} {...hover(!can)}>
          {LEAVES.map(([s, y], i) => (
            <mesh key={i} position={[s * 0.38, y, 0]} rotation={[0, 0, s * -0.5]} scale={[1, 0.32, 0.55]} castShadow>
              <sphereGeometry args={[0.36, 18, 12]} />
              <meshStandardMaterial color={col("Leaf", LEAF)} roughness={0.6} />
            </mesh>
          ))}
        </group>
        <group onClick={tap("Flower")} {...hover(!can)}>
          {[[0, 2.4], ...(fruit ? [[-0.72, 1.4]] : [])].map(([x, y], k) => (
            <group key={k} position={[x, y, 0]}>
              {[0, 1, 2, 3, 4].map((i) => (
                <mesh key={i} position={[Math.cos((i * 2 * Math.PI) / 5) * 0.14, Math.sin((i * 2 * Math.PI) / 5) * 0.14, 0]} scale={[1, 0.6, 0.35]}>
                  <sphereGeometry args={[0.12, 14, 10]} />
                  <meshStandardMaterial color={picked === "Flower" ? C.blue : fruit ? "#FFFFFF" : "#F4A6B8"} roughness={0.5} />
                </mesh>
              ))}
              <mesh>
                <sphereGeometry args={[0.07, 12, 10]} />
                <meshStandardMaterial color="#F2C94C" />
              </mesh>
            </group>
          ))}
        </group>
        {fruit && (
          <group onClick={tap("Fruit")} {...hover(!can)}>
            {[
              [0.75, 1.55, 0.2],
              [0.55, 1.6, -0.15],
              [-0.55, 1.1, 0.1],
              [0.25, 0.85, 0.15],
            ].map(([x, y, r], i) => (
              <mesh key={i} position={[x, y, 0]} rotation={[0, 0, Math.PI + r]} castShadow>
                <coneGeometry args={[0.07, 0.45, 12]} />
                <meshPhysicalMaterial color={picked === "Fruit" ? C.blue : "#C0392B"} roughness={0.25} clearcoat={0.8} />
              </mesh>
            ))}
          </group>
        )}
      </Sway>
      {flags.map((f) => {
        const p = where[f.part];
        const x = 1.95;
        const y = p[1];
        return (
          <group key={f.letter}>
            <Tube from={[p[0] + 0.1, y, 0]} to={[x - 0.35, y, 0]} r={0.012} color={C.ink} />
            <Label3D
              text={f.name ? `${f.letter} · ${f.name}` : f.letter}
              position={[x + (f.name ? 0.45 : 0), y, 0]}
              size={[f.name ? 1.6 : 0.6, 0.5]}
              style={{ bg: active ? "#EAF2FC" : "#FFFFFF", fg: f.name ? C.blue : C.ink, border: active || f.name ? C.blue : C.ink, scale: 0.6, weight: 800 }}
              onClick={(e) => {
                e.stopPropagation();
                if (!ro && onFlag) onFlag(f.letter);
              }}
            />
          </group>
        );
      })}
    </Stage3D>
  );
}

/** The plant's gentle sway. */
function Sway({ reduced, children }: { reduced: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && !reduced) ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.035;
  });
  return <group ref={ref}>{children}</group>;
}

/** The sawn top lifts and swings aside, so the cut face is in view. */
function SawnTop({ cut, reduced, children }: { cut: boolean; reduced: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    t.current += ((cut ? 1 : 0) - t.current) * (reduced ? 1 : Math.min(1, dt * 3));
    // The top tips over and lies on the grass behind the stump, so the cut face is clear.
    const k = t.current;
    g.position.set(-0.4 * k, 1.2 - 0.78 * k, -0.7 * k);
    g.rotation.set(0, -0.75 * k, 1.52 * k);
  });
  return (
    <group ref={ref} position={[0, 1.2, 0]}>
      {children}
    </group>
  );
}

function CutFace() {
  const rings = useRingTexture();
  return (
    <mesh position={[0, 1.205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.42, 40]} />
      <meshBasicMaterial map={rings} toneMapped={false} />
    </mesh>
  );
}

/** Rings of a sawn trunk, painted once. */
function useRingTexture() {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const ctx = cv.getContext("2d")!;
    ctx.fillStyle = "#5A3E22";
    ctx.beginPath();
    ctx.arc(128, 128, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E9D3A8";
    ctx.beginPath();
    ctx.arc(128, 128, 104, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#B9935A";
    ctx.lineWidth = 4;
    for (let r = 90; r > 6; r -= 15) {
      ctx.beginPath();
      ctx.arc(128, 128, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return tex;
}

export function Tree3D({ cut, onSaw, word, onLabel, active, readOnly }: { cut: boolean; onSaw?: () => void; word?: string; onLabel?: () => void; active?: boolean; readOnly?: boolean }) {
  const reduced = useReducedMotion();
  const ro = !!readOnly;
  return (
    <Stage3D zoom={false}
      camera={{ position: [0, 3, 8], fov: 40 }}
      target={[0.2, 1.5, 0]}
      height="clamp(300px, 36vw, 440px)"
      background="#F4F7FB"
      readOnly={ro}
      badge={cut ? "3D tree · the cut face of the trunk" : "3D tree · tap the trunk to saw it"}
      lighting="studio"
      orbit={{ minDistance: 3, maxDistance: 14, maxPolarAngle: 1.5 }}
    >
      <CameraFit width={6.6} depth={7.2} target={[-0.2, 2.0, 0]} reduced={reduced} elev={0.5} />
      <Studio shadowScale={10} shadowOpacity={0.3} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 48]} />
        <meshStandardMaterial color="#C9D8B6" roughness={1} />
      </mesh>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (!ro && !cut && onSaw) onSaw();
        }}
        {...hover(ro || cut || !onSaw)}
      >
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.5, 1.2, 28]} />
          <meshStandardMaterial color="#6B4F2A" roughness={0.95} />
        </mesh>
        {cut && <CutFace />}
      </group>
      <SawnTop cut={cut} reduced={reduced}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.42, 1.8, 28]} />
          <meshStandardMaterial color="#6B4F2A" roughness={0.95} />
        </mesh>
        {[
          [0, 2.3, 0, 1],
          [-0.6, 2.0, 0.2, 0.75],
          [0.65, 2.05, -0.1, 0.8],
          [0.1, 2.75, -0.2, 0.7],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <icosahedronGeometry args={[r, 1]} />
            <meshStandardMaterial color={i % 2 ? "#4E8A43" : "#5B9A4E"} roughness={0.8} flatShading />
          </mesh>
        ))}
      </SawnTop>
      {cut && (
        <>
          <mesh position={[1.05, 1.3, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.75, 6]} />
            <meshBasicMaterial color={C.ink} />
          </mesh>
          <Label3D
            text={word ? word : "Hard outer layer: ?"}
            position={[2.15, 1.3, 0]}
            size={[1.6, 0.45]}
            style={{ bg: active ? "#EAF2FC" : "#FFFFFF", fg: word ? C.blue : C.muted, border: active || word ? C.blue : "#94A3B8", scale: 0.5, weight: 800 }}
            onClick={(e) => {
              e.stopPropagation();
              if (!ro && onLabel) onLabel();
            }}
          />
        </>
      )}
    </Stage3D>
  );
}
