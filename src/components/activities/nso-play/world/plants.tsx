"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { approach, type V3 } from "./parts";
import { Tree3D, treeShape } from "./tree";

/**
 * Real plants by name. Each grows, sways and gives way to a push as its own kind of stem does, so a
 * student can tell a herb from a shrub by handling it. Nothing here names a plant's group on screen.
 */
type Form = "herb" | "grass" | "shrub" | "tree" | "palm" | "pine" | "banana" | "climber" | "creeper" | "lotus";
type Bit = { c: string; r?: number; s?: V3; n?: number };
export interface Species {
  form: Form;
  /** Height when grown, in scene units. */
  h: number;
  leaf: string;
  /** Leaf length and width. */
  size?: [number, number];
  stem?: string;
  fruit?: Bit;
  flower?: Bit;
  /** Hanging roots. */
  props?: boolean;
  /** Stalks from the ground. */
  stalks?: number;
}

export const PLANTS: Record<string, Species> = {
  Coriander: { form: "herb", h: 0.75, leaf: "#5DAE45", size: [0.13, 0.12], stalks: 6 },
  Spinach: { form: "herb", h: 0.6, leaf: "#2F7D3A", size: [0.42, 0.24], stalks: 7 },
  Mint: { form: "herb", h: 0.8, leaf: "#3E9A4C", size: [0.2, 0.14], stalks: 5 },
  Mustard: { form: "herb", h: 1.25, leaf: "#6BA640", size: [0.26, 0.12], stalks: 4, flower: { c: "#F6C915", r: 0.06, n: 4 } },
  Herb: { form: "herb", h: 0.7, leaf: "#5DAE45", size: [0.18, 0.12], stalks: 5 },
  Carrot: { form: "herb", h: 0.7, leaf: "#5FB04A", size: [0.12, 0.08], stalks: 6 },
  Potato: { form: "herb", h: 0.75, leaf: "#4C8F3F", size: [0.24, 0.16], stalks: 4, flower: { c: "#EDE4FF", r: 0.05, n: 1 } },
  Turnip: { form: "herb", h: 0.65, leaf: "#4E9C41", size: [0.36, 0.17], stalks: 6 },
  Rice: { form: "grass", h: 1.05, leaf: "#8DB843", fruit: { c: "#E2B84A", r: 0.035, n: 6 }, stalks: 7 },
  Grass: { form: "grass", h: 0.6, leaf: "#6DB04A", stalks: 10 },
  Sugarcane: { form: "grass", h: 2, leaf: "#79B24B", stem: "#9C5B73", stalks: 5 },
  Maize: { form: "grass", h: 1.5, leaf: "#63A73F", fruit: { c: "#F2C230", r: 0.1, s: [1, 2.2, 1], n: 1 }, stalks: 2 },
  Bamboo: { form: "grass", h: 2.6, leaf: "#79B24B", stem: "#7FAE3C", stalks: 6 },
  Jute: { form: "grass", h: 2, leaf: "#6BAF4A", stem: "#8FAE55", stalks: 6 },
  Flax: { form: "grass", h: 1.3, leaf: "#7DB46A", stem: "#8FBF6A", flower: { c: "#5B8DEF", r: 0.08, n: 5 }, stalks: 6 },
  Onion: { form: "grass", h: 0.8, leaf: "#5DA548", stalks: 4 },
  Ginger: { form: "grass", h: 1.1, leaf: "#5FAE52", stalks: 4 },
  Rose: { form: "shrub", h: 1.1, leaf: "#3F8F45", flower: { c: "#E0315A", r: 0.13, n: 5 } },
  Hibiscus: { form: "shrub", h: 1.35, leaf: "#3B8B40", flower: { c: "#F0453A", r: 0.16, n: 5 } },
  Cotton: { form: "shrub", h: 1.15, leaf: "#5B9A46", fruit: { c: "#FFFFFF", r: 0.12, n: 8 } },
  Tea: { form: "shrub", h: 1.05, leaf: "#3E8E41", flower: { c: "#FFFDF2", r: 0.07, n: 4 } },
  Tulsi: { form: "shrub", h: 1.05, leaf: "#4C8A4A", flower: { c: "#9A6BB8", r: 0.05, n: 7 } },
  Shrub: { form: "shrub", h: 1.2, leaf: "#4E9C48", flower: { c: "#F28AB2", r: 0.1, n: 5 } },
  Henna: { form: "shrub", h: 1.4, leaf: "#5C9C4A", flower: { c: "#FFF6D8", r: 0.06, n: 5 } },
  Coffee: { form: "shrub", h: 1.35, leaf: "#2F7A3B", fruit: { c: "#C62828", r: 0.07, n: 10 } },
  Mango: { form: "tree", h: 2.5, leaf: "#3E8E41", fruit: { c: "#F6A623", r: 0.13, s: [0.85, 1.2, 0.85], n: 6 } },
  Neem: { form: "tree", h: 2.6, leaf: "#5CA84C" },
  Tree: { form: "tree", h: 2.5, leaf: "#4DA050" },
  Apple: { form: "tree", h: 2.2, leaf: "#4DA050", fruit: { c: "#D92D20", r: 0.12, n: 7 } },
  Pomegranate: { form: "tree", h: 1.9, leaf: "#4E9C48", fruit: { c: "#C2264B", r: 0.14, n: 5 } },
  Banyan: { form: "tree", h: 2.4, leaf: "#3C8040", props: true },
  Gulmohar: { form: "tree", h: 2.4, leaf: "#5DAA4B", flower: { c: "#F04E23", r: 0.12, n: 12 } },
  Acacia: { form: "tree", h: 2.1, leaf: "#8CAA4C" },
  Sheesham: { form: "tree", h: 2.6, leaf: "#64A84F" },
  Pine: { form: "pine", h: 2.7, leaf: "#2F7D4F" },
  Palm: { form: "palm", h: 2.4, leaf: "#4BA24E", fruit: { c: "#8A5A2B", r: 0.12, n: 3 } },
  Banana: { form: "banana", h: 1.9, leaf: "#66B447", fruit: { c: "#F4CF3A", r: 0.05, n: 6 } },
  Pea: { form: "climber", h: 1.7, leaf: "#7CC06A", size: [0.18, 0.15], fruit: { c: "#4E9C3C", r: 0.05, s: [1, 3.4, 0.7], n: 5 }, flower: { c: "#FFFFFF", r: 0.06, n: 3 } },
  Grapevine: { form: "climber", h: 1.8, leaf: "#5BA24A", size: [0.26, 0.26], fruit: { c: "#6B2D8B", r: 0.13, s: [0.9, 1.4, 0.9], n: 4 } },
  "Money plant": { form: "climber", h: 1.7, leaf: "#8CCB4E", size: [0.28, 0.22] },
  "Bottle gourd": { form: "climber", h: 1.7, leaf: "#5DA548", size: [0.28, 0.26], fruit: { c: "#A9D27A", r: 0.13, s: [0.8, 2.2, 0.8], n: 2 }, flower: { c: "#FFFFFF", r: 0.08, n: 2 } },
  "Bitter gourd": { form: "climber", h: 1.7, leaf: "#5FA84E", size: [0.22, 0.2], fruit: { c: "#5E9C3C", r: 0.08, s: [0.8, 2.6, 0.8], n: 4 }, flower: { c: "#F6D21F", r: 0.06, n: 3 } },
  Bougainvillea: { form: "climber", h: 1.8, leaf: "#4E9C48", size: [0.18, 0.14], stem: "#8A5A34", flower: { c: "#D6249F", r: 0.11, n: 9 } },
  Pumpkin: { form: "creeper", h: 1.5, leaf: "#5DA548", size: [0.32, 0.32], fruit: { c: "#F0861C", r: 0.3, s: [1.15, 0.8, 1.15], n: 1 } },
  Watermelon: { form: "creeper", h: 1.5, leaf: "#5FAE52", size: [0.28, 0.2], fruit: { c: "#2E7D4F", r: 0.32, s: [1.3, 0.95, 1], n: 1 } },
  Muskmelon: { form: "creeper", h: 1.5, leaf: "#6CB05A", size: [0.28, 0.24], fruit: { c: "#E3B566", r: 0.25, n: 1 } },
  Lotus: { form: "lotus", h: 0.6, leaf: "#3F9C58", flower: { c: "#F48FB1", r: 0.2, n: 1 } },
};

const BALL = new THREE.SphereGeometry(1, 14, 10);
const TWO = Math.PI * 2;
/** Repeatable spread, so a plant looks the same every time it is drawn. */
const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Blob({ p = [0, 0, 0], s, c, r = [0, 0, 0], shade = true }: { p?: V3; s: V3; c: string; r?: V3; shade?: boolean }) {
  return (
    <mesh geometry={BALL} position={p} scale={s} rotation={r} castShadow={shade}>
      <meshStandardMaterial color={c} roughness={0.75} />
    </mesh>
  );
}
/** A leaf growing out along +x from its own foot. */
function Leaf({ p, turn, lift = 0.4, len, wide, c }: { p?: V3; turn: number; lift?: number; len: number; wide: number; c: string }) {
  return (
    <group position={p} rotation={[0, turn, 0]}>
      <group rotation={[0, 0, lift]}>
        <Blob p={[len / 2, 0, 0]} s={[len / 2, 0.012, wide / 2]} c={c} shade={len > 0.25} />
      </group>
    </group>
  );
}
function Fruit({ bit, p }: { bit: Bit; p: V3 }) {
  const r = bit.r ?? 0.08;
  const s = bit.s ?? [1, 1, 1];
  return <Blob p={p} s={[r * s[0], r * s[1], r * s[2]]} c={bit.c} />;
}
function Petals({ bit, p }: { bit: Bit; p: V3 }) {
  const r = bit.r ?? 0.08;
  return (
    <group position={p} rotation={[0.9, 0, 0]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Blob key={i} p={[Math.cos((i * TWO) / 5) * r * 0.62, 0, Math.sin((i * TWO) / 5) * r * 0.62]} s={[r * 0.55, r * 0.3, r * 0.55]} c={bit.c} shade={false} />
      ))}
      <Blob p={[0, r * 0.2, 0]} s={[r * 0.28, r * 0.28, r * 0.28]} c="#F7D04B" shade={false} />
    </group>
  );
}
const Rod = ({ h, r, c, p = [0, 0, 0] }: { h: number; r: number; c: string; p?: V3 }) => (
  <mesh position={[p[0], p[1] + h / 2, p[2]]} castShadow>
    <cylinderGeometry args={[r * 0.8, r, h, 9]} />
    <meshStandardMaterial color={c} roughness={0.8} />
  </mesh>
);

/** A stalk of short pieces, so it curves when it leans. Each piece leans a share of `lean`. */
function Stalk({ n, len, r, c, lean, at }: { n: number; len: number; r: number; c: string; lean: React.RefObject<number>; at?: (i: number) => React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = -(lean.current ?? 0);
  });
  return (
    <group ref={ref}>
      <Rod h={len} r={r} c={c} />
      <group position={[0, len, 0]}>
        {at?.(n)}
        {n > 1 && <Stalk n={n - 1} len={len} r={r * 0.85} c={c} lean={lean} at={at} />}
      </group>
    </group>
  );
}

/** A broad tree that leans as one piece from its foot, with fruit or flowers hanging on the front of the crown. */
function TreeBody({ name, sp, lean }: { name: string; sp: Species; lean: React.RefObject<number> }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = -(lean.current ?? 0) * 2;
  });
  const { h } = sp;
  const acacia = name === "Acacia";
  const shape = useMemo(() => treeShape(h, { flat: acacia ? 0.55 : 1, wide: acacia ? 1.3 : 0.85, seed: name.length }), [h, name, acacia]);
  const at = (j: number): V3 => {
    const q = shape.hang[j % shape.hang.length];
    const k = Math.floor(j / shape.hang.length);
    return [q[0] + k * 0.1 * h, q[1] + k * 0.09 * h, q[2] - k * 0.04 * h];
  };
  return (
    <group ref={ref}>
      <Tree3D h={h} leaf={sp.leaf} shape={shape} />
      {[sp.fruit, sp.flower].map((b, w) => b && Array.from({ length: b.n ?? 5 }, (_, j) => <Fruit key={`${w}${j}`} bit={b} p={at(j * 2 + w)} />))}
      {sp.props && [-0.3, -0.17, 0.16, 0.28].map((x) => <Rod key={x} h={h * 0.5} r={0.025} c="#8A6A48" p={[x * h, 0, 0.1 * h]} />)}
    </group>
  );
}

const WOODY: Form[] = ["shrub", "tree", "pine", "palm"];
/** How far the top leans when pushed, in radians. */
export const giveOf = (name: string) => {
  const f = PLANTS[name].form;
  return WOODY.includes(f) ? 0.07 : f === "banana" ? 0.32 : 1.15;
};
export const isWoody = (name: string) => WOODY.includes(PLANTS[name].form);
export const climbs = (name: string) => PLANTS[name].form === "climber";

/** Points of a vine: up and round a stick, or flat along the ground. */
function vine(up: boolean, h: number, i: number, n: number): V3 {
  const u = i / n;
  if (up) return [Math.cos(u * 15) * 0.09, 0.05 + u * h, Math.sin(u * 15) * 0.09];
  return [u * h * 1.05 - h * 0.5, 0.06 + Math.sin(u * 9) * 0.03, Math.sin(u * 7) * 0.24 + 0.1];
}

export function Plant({
  name,
  p = [0, 0, 0],
  scale = 1,
  grow = 1,
  push = 0,
  wind,
  stick,
  children,
}: {
  name: string;
  p?: V3;
  scale?: number;
  /** 0 a seedling, 1 full grown; a function is read every frame. */
  grow?: number | (() => number);
  /** Counts up with every push. */
  push?: number;
  /** Strength of a steady wind, 0 to 1, read every frame. */
  wind?: () => number;
  /** For climbers: is there something to climb? Without it the plant lies on the ground. */
  stick?: boolean;
  children?: React.ReactNode;
}) {
  const sp = PLANTS[name];
  const root = useRef<THREE.Group>(null);
  const bits = useRef<(THREE.Group | null)[]>([]);
  const lean = useRef(0);
  const since = useRef(9);
  const seen = useRef(push);
  useEffect(() => {
    if (push !== seen.current) since.current = 0;
    seen.current = push;
  }, [push]);
  const isVine = sp.form === "climber" || sp.form === "creeper";
  const pieces = sp.form === "herb" || sp.form === "grass" ? 4 : sp.form === "banana" ? 3 : 2;
  const now = useRef(typeof grow === "number" ? grow : grow());
  useFrame(({ clock }, dt) => {
    since.current += dt;
    const s = since.current;
    // A push: over quickly, held a moment, then back up with a small swing.
    const shove = s < 0.35 ? Math.sin((s / 0.35) * (Math.PI / 2)) : s < 0.9 ? 1 : Math.exp(-(s - 0.9) * 2.2) * Math.cos((s - 0.9) * 5);
    const sway = Math.sin(clock.elapsedTime * 1.3 + p[0] * 2) * 0.012;
    const w = wind ? wind() * (0.85 + 0.15 * Math.sin(clock.elapsedTime * 6 + p[0])) : 0;
    lean.current = (Math.max(shove, w) * giveOf(name)) / pieces + sway;
    const want = typeof grow === "function" ? grow() : grow;
    now.current = typeof grow === "function" ? want : approach(now.current, want, 4, dt);
    const g = now.current;
    if (isVine) {
      bits.current.forEach((b, i) => {
        if (b) b.scale.setScalar(Math.max(0.0001, Math.min(1, g * (bits.current.length + 1) - i)));
      });
    } else root.current?.scale.setScalar(Math.max(0.0001, 0.12 + 0.88 * g));
  });

  let body: React.ReactNode = null;
  const { h, leaf, fruit, flower } = sp;
  if (sp.form === "herb" || sp.form === "grass") {
    const n = sp.stalks ?? 5;
    const thick = sp.stem ? (name === "Sugarcane" || name === "Bamboo" ? 0.06 : 0.03) : 0.02;
    const [len, wide] = sp.size ?? [h * 0.42, 0.06];
    body = Array.from({ length: n }, (_, k) => {
      const a = (k / n) * TWO + 0.4;
      const tall = h * (0.82 + rnd(k) * 0.3);
      const out = sp.form === "herb" ? 0.32 : 0.12;
      return (
        <group key={k} position={[Math.cos(a) * 0.09 * (sp.stem ? 2.4 : 1), 0, Math.sin(a) * 0.09 * (sp.stem ? 2 : 1)]} rotation={[Math.sin(a) * out, 0, -Math.cos(a) * out]}>
          <Stalk
            n={4}
            len={tall / 4}
            r={thick}
            c={sp.stem ?? "#7DBB5A"}
            lean={lean}
            at={(i) => (
              <>
                {[0, 1].map((e) => (
                  <Leaf key={e} turn={a + i * 2.2 + e * 2.6} lift={sp.form === "grass" ? 0.75 : 0.35} len={len * (0.65 + i * 0.12)} wide={wide * (0.7 + i * 0.1)} c={leaf} />
                ))}
                {i === 1 && flower && k < (flower.n ?? 3) && <Petals bit={flower} p={[0, 0.04, 0]} />}
                {fruit && (name === "Maize" ? i === 2 && <Fruit bit={fruit} p={[0.1, 0, 0.06]} /> : i === 1 && Array.from({ length: fruit.n ?? 1 }, (_, j) => <Fruit key={j} bit={fruit} p={[0.05 + j * 0.025, 0.06 - j * j * 0.012, 0.02 * (j % 2)]} />))}
              </>
            )}
          />
        </group>
      );
    });
  } else if (sp.form === "shrub") {
    const tips: V3[] = Array.from({ length: 7 }, (_, k) => {
      const a = k * 2.4;
      const o = 0.16 + 0.2 * rnd(k, 2);
      return [Math.cos(a) * o * h, h * (0.5 + 0.42 * rnd(k, 3)), Math.sin(a) * o * h];
    });
    body = (
      <Stalk
        n={1}
        len={0.02}
        r={0.07}
        c="#7A4E2B"
        lean={lean}
        at={() => (
          <>
            {tips.map(([x, y, z], k) => (
              <group key={k}>
                <group rotation={[Math.atan2(z, Math.hypot(x, y)), 0, -Math.atan2(x, y)]}>
                  <Rod h={Math.hypot(x, y, z)} r={0.032} c="#7A4E2B" />
                </group>
                <Blob p={[x, y, z]} s={[0.2 * h, 0.17 * h, 0.2 * h]} c={leaf} />
              </group>
            ))}
            {[fruit, flower].map((b, w) => b && Array.from({ length: b.n ?? 4 }, (_, j) => {
              const [x, y, z] = tips[j % 7];
              const a = j * 1.9 + w;
              const q: V3 = [x + Math.cos(a) * 0.17 * h, y + 0.09 * h + rnd(j, 5) * 0.08, z + 0.15 * h];
              return w ? <Petals key={`f${j}`} bit={b} p={q} /> : <Fruit key={`r${j}`} bit={b} p={q} />;
            }))}
          </>
        )}
      />
    );
  } else if (sp.form === "tree") {
    body = <TreeBody name={name} sp={sp} lean={lean} />;
  } else if (sp.form === "pine") {
    body = (
      <Stalk n={2} len={h * 0.22} r={0.11} c="#7A4E2B" lean={lean} at={(i) => i === 1 && [0, 1, 2, 3].map((k) => (
        <mesh key={k} position={[0, h * (0.02 + k * 0.17), 0]} castShadow>
          <coneGeometry args={[h * (0.25 - k * 0.05), h * 0.26, 14]} />
          <meshStandardMaterial color={leaf} roughness={0.9} />
        </mesh>
      ))} />
    );
  } else if (sp.form === "palm" || sp.form === "banana") {
    const palm = sp.form === "palm";
    const n = palm ? 9 : 7;
    body = (
      <Stalk n={palm ? 2 : 3} len={h * (palm ? 0.42 : 0.24)} r={palm ? 0.1 : 0.13} c={palm ? "#A0784A" : "#A8C06A"} lean={lean} at={(i) => i === 1 && (
        <>
          {Array.from({ length: n }, (_, k) => (
            <group key={k} rotation={[0, (k / n) * TWO + 0.3, 0]}>
              <group rotation={[0, 0, palm ? 0.35 - (k % 3) * 0.3 : 0.95 - (k % 2) * 0.35]}>
                <Blob p={[h * 0.19, 0, 0]} s={[h * 0.2, 0.02, palm ? 0.07 : 0.14]} c={leaf} />
                <group position={[h * 0.36, 0, 0]} rotation={[0, 0, -0.85]}>
                  <Blob p={[h * 0.1, 0, 0]} s={[h * 0.12, 0.016, palm ? 0.05 : 0.1]} c={leaf} />
                </group>
              </group>
            </group>
          ))}
          {palm && fruit && Array.from({ length: fruit.n ?? 3 }, (_, j) => <Fruit key={j} bit={fruit} p={[Math.cos(j * 2.1) * 0.13, -0.12, Math.sin(j * 2.1) * 0.13]} />)}
          {!palm && fruit && Array.from({ length: fruit.n ?? 6 }, (_, j) => (
            <mesh key={j} position={[0.2 + (j % 3) * 0.06, -0.1 - Math.floor(j / 3) * 0.1, 0.16]} rotation={[0, 0, 0.5]} castShadow>
              <capsuleGeometry args={[0.035, 0.12, 4, 8]} />
              <meshStandardMaterial color={fruit.c} roughness={0.6} />
            </mesh>
          ))}
        </>
      )} />
    );
  } else if (isVine) {
    const up = sp.form === "climber" && !!stick;
    const n = 16;
    const [len, wide] = sp.size ?? [0.2, 0.16];
    bits.current.length = n;
    body = Array.from({ length: n }, (_, i) => {
      const a = vine(up, h, i, n);
      const b = vine(up, h, i + 1, n);
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
      const one = (b2?: Bit) => Math.max(1, Math.round((n - 2) / (b2?.n ?? 1)));
      const fr = fruit && (sp.form === "creeper" ? i === 10 : i > 1 && i % one(fruit) === one(fruit) - 1);
      const fl = flower && i % one(flower) === 1;
      const R = fruit?.r ?? 0;
      return (
        <group key={i} ref={(g) => { bits.current[i] = g; }} position={a}>
          <mesh rotation={q} position={[d.x / 2, d.y / 2, d.z / 2]} castShadow>
            <cylinderGeometry args={[0.022, 0.024, d.length() * 1.1, 7]} />
            <meshStandardMaterial color={sp.stem ?? "#7DBB5A"} roughness={0.8} />
          </mesh>
          <Leaf turn={i * 2.3} lift={up ? 0.3 : 0.5} len={len} wide={wide} c={leaf} />
          {fr && fruit && <Fruit bit={fruit} p={up ? [Math.cos(i * 1.7) * 0.2, -0.12, 0.16] : [0.05, R * (fruit.s?.[1] ?? 1) * 0.75, 0.26 + R * 0.4]} />}
          {fl && flower && <Petals bit={flower} p={[Math.cos(i * 2.9) * 0.1, up ? 0.06 : 0.16, 0.12]} />}
        </group>
      );
    });
  } else {
    body = (
      <>
        {([[0, 0.05, 0], [0.42, 0.05, 0.12], [-0.4, 0.05, 0.16]] as V3[]).map((q, k) => (
          <Blob key={k} p={q} s={[0.26, 0.012, 0.24]} c={leaf} />
        ))}
        <Rod h={0.3} r={0.02} c="#6FA84E" />
        {Array.from({ length: 12 }, (_, k) => (
          <group key={k} position={[0, 0.32, 0]} rotation={[0, (k / 12) * TWO * 1.5, 0]}>
            <Blob p={[0.09, 0.06, 0]} s={[0.05, 0.13, 0.06]} r={[0, 0, k % 2 ? -0.85 : -0.4]} c={flower!.c} shade={false} />
          </group>
        ))}
      </>
    );
  }
  return (
    <group position={p} scale={scale}>
      {stick && <Rod h={h * 1.12} r={0.035} c="#B98650" />}
      <group ref={root}>{body}</group>
      {children}
    </group>
  );
}
