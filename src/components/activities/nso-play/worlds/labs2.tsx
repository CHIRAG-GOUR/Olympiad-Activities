"use client";

import React from "react";
import * as THREE from "three";
import { Live, Swell, span } from "../world/make";
import { Halo, type V3 } from "../world/parts";
import { Piece, Tag } from "../world/things";
import type { Demo } from "./demos";

/** Experiments for living things, forces and matter. They show; the student decides. */

const at = (n: number, i: number, gap = 9 / n) => (i - (n - 1) / 2) * Math.min(2.6, gap);
const jit = (i: number) => Math.sin(i * 12.9898) * 0.5;
const bench = <Piece d={["r", 0, 0.12, 0, 10.6, 0.24, 1.9, "#FFFFFF"]} />;
const Flame = ({ p, s = 1 }: { p: V3; s?: number }) => (
  <Live p={p} move={(g, k) => g.scale.set(s, s * (1 + Math.sin(k * 11) * 0.12), s)}>
    <Piece d={["k", 0, 0.25, 0, 0.42, 0.6, 0.42, "#FF9F1C"]} />
    <Piece d={["k", 0, 0.18, 0.05, 0.24, 0.38, 0.34, "#FFE066"]} />
  </Live>
);
const Arrow = ({ p, len, c, r = 0 }: { p: V3; len: number; c: string; r?: number }) => (
  <group position={p} rotation={[0, 0, r]}>
    <Piece d={["b", len / 2, 0, 0, len, 0.09, 0.05, c]} />
    <Piece d={["k", len + 0.12, 0, 0, 0.26, 0.28, 0.08, c, 0, 0, -1.5708]} />
  </group>
);
const Glass = ({ p, s, c = "#CBE9F7", o = 0.3 }: { p: V3; s: V3; c?: string; o?: number }) => (
  <mesh position={p} scale={s}><boxGeometry /><meshPhysicalMaterial color={c} transparent opacity={o} roughness={0.05} depthWrite={false} /></mesh>
);
/** A dial whose needle sweeps from `from` to `to` of a half circle. */
const Dial = ({ p, v, label }: { p: V3; v: () => number; label: string }) => (
  <group position={p}>
    <Piece d={["c", 0, 0, 0, 1.3, 0.08, 1.3, "#FFFFFF", 1.5708]} />
    {Array.from({ length: 9 }, (_, k) => <Piece key={k} d={["b", Math.cos(Math.PI - (k / 8) * Math.PI) * 0.52, Math.sin(Math.PI - (k / 8) * Math.PI) * 0.52, 0.05, 0.1, 0.03, 0.02, "#1D2733", 0, 0, Math.PI - (k / 8) * Math.PI]} />)}
    <Live p={[0, 0, 0.07]} move={(g) => { g.rotation.z = Math.PI - Math.min(1, Math.max(0, v())) * Math.PI; }}><Piece d={["b", 0.24, 0, 0, 0.5, 0.05, 0.02, "#E2483D"]} /></Live>
    <Tag text={label} p={[0, -0.5, 0.05]} h={0.22} />
  </group>
);

/* ── plants and animals ── */

type Store = "root" | "stem" | "leaf" | "fruit";
/** Lift plants out of the soil to see what is underneath: [name, where food is kept, colour of the store]. */
export const dig = (items: [string, Store, string][], goal = "Pull each plant out of the soil. Look for buds, rings and hairs on the fat parts."): Demo => ({
  goal, start: "Pull them up",
  scene: (t) => (
    <>
      <Piece d={["b", 0, 0.45, 0, 10.6, 0.9, 1.8, "#8A5A34"]} />
      {items.map(([n, store, c], i) => (
        <group key={n} position={[at(items.length, i), 0, 0]}>
          <Live move={(g) => { g.position.y = span(t(), 0, 0.8) * 1.05; }}>
            <Piece d={["c", 0, 1.35, 0, 0.1, 0.9, 0.1, "#5B9A3A"]} />
            {[-1, 1].map((s) => <Piece key={s} d={["s", s * 0.3, 1.75, 0, store === "leaf" ? 0.75 : 0.5, store === "leaf" ? 0.32 : 0.2, 0.3, store === "leaf" ? c : "#5DB04A", 0, 0, s * 0.5]} />)}
            {store === "fruit" && [-0.3, 0.3].map((x) => <Piece key={x} d={["s", x, 1.45, 0.2, 0.34, 0.42, 0.34, c]} />)}
            {store === "root" && <><Piece d={["k", 0, 0.45, 0, 0.5, 1.2, 0.5, c, 3.1416]} />{Array.from({ length: 6 }, (_, k) => <Piece key={k} d={["b", (k % 2 ? 0.2 : -0.2) * (1 - k / 7), 0.75 - k * 0.12, 0.1, 0.3, 0.015, 0.015, "#F4E9D0", 0, 0, k % 2 ? -0.4 : 0.4]} />)}</>}
            {store === "stem" && <>{[-0.45, 0, 0.45].map((x, k) => <group key={x}><Piece d={["s", x, 0.75, 0, 0.55, 0.42, 0.45, c]} /><Piece d={["t", x + 0.2, 0.75, 0, 0.45, 0.04, 1, "#8A6A3A", 0, 1.5708]} /><Piece d={["k", x, 1.02, 0.1, 0.12, 0.18, 0.12, "#B7D36A"]} />{k === 1 && <Piece d={["b", x, 0.45, 0, 0.02, 0.3, 0.02, "#F4E9D0"]} />}</group>)}</>}
            {(store === "leaf" || store === "fruit") && Array.from({ length: 5 }, (_, k) => <Piece key={k} d={["b", (k - 2) * 0.1, 0.65, 0, 0.02, 0.6, 0.02, "#F4E9D0", 0, 0, (k - 2) * 0.25]} />)}
          </Live>
          <Tag text={n} p={[0, 0.25, 1]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

export type Body = "four" | "fish" | "insect" | "worm" | "wing" | "shell" | "ape";
/** A simple animal, about 3 long, facing +x, centred on its body. */
export function Critter({ kind, c, fur, ears }: { kind: Body; c: string; fur?: boolean; ears?: boolean }) {
  const eye = (x: number, y: number) => [-1, 1].map((s) => <Piece key={s} d={["s", x, y, s * 0.2, 0.1, 0.1, 0.06, "#1D2733"]} />);
  if (kind === "fish")
    return (
      <>
        <Piece d={["s", 0, 0, 0, 2.6, 1.1, 0.7, c]} /><Piece d={["s", 0.35, -0.15, 0, 1.8, 0.6, 0.6, "#FFE2B8"]} />
        <Piece d={["k", -1.5, 0, 0, 0.9, 0.8, 0.12, c, 0, 0, 1.5708]} /><Piece d={["k", 0, 0.55, 0, 0.9, 0.55, 0.1, c, 0, 0, 0.3]} />
        <Piece d={["s", 0.25, -0.25, 0.32, 0.5, 0.22, 0.08, c, 0, 0, -0.5]} />{eye(0.95, 0.15)}
      </>
    );
  if (kind === "worm")
    return <>{Array.from({ length: 10 }, (_, k) => <Piece key={k} d={["s", 1.35 - k * 0.3, Math.sin(k * 0.8) * 0.08, 0, 0.42, 0.36, 0.36, k === 2 ? "#C0606A" : c]} />)}</>;
  if (kind === "insect")
    return (
      <>
        <Piece d={["s", -0.6, 0, 0, 1.5, 0.7, 0.7, c]} />{[0, 1, 2, 3].map((k) => <Piece key={k} d={["t", -1 + k * 0.28, 0, 0, 0.62, 0.04, 1, "#00000022", 0, 1.5708]} />)}
        <Piece d={["s", 0.45, 0.05, 0, 0.7, 0.55, 0.55, c]} /><Piece d={["s", 1.05, 0.1, 0, 0.5, 0.48, 0.46, c]} />{eye(1.2, 0.2)}
        {[-1, 1].map((s) => [0.2, 0.45, 0.7].map((x) => <Piece key={`${s}${x}`} d={["c", x, -0.35, s * 0.4, 0.06, 0.7, 0.06, "#2B2B2B", s * 0.6, 0, 0]} />))}
        {[-1, 1].map((s) => <Piece key={s} d={["c", 1.45, 0.5, s * 0.15, 0.04, 0.8, 0.04, "#2B2B2B", s * 0.3, 0, -0.7]} />)}
      </>
    );
  if (kind === "wing")
    return (
      <>
        <Piece d={["h", 0, 0, 0, 0.5, 1.6, 0.5, c, 0, 0, 1.5708]} /><Piece d={["s", 0.85, 0.1, 0, 0.55, 0.5, 0.5, c]} />{eye(1.02, 0.2)}
        {[-1, 1].map((s) => <Piece key={s} d={["s", 0, 0.45, s * 0.85, 1.6, 0.1, 1.4, c === "#F2A81D" ? "#F7C948" : "#6B5B6E", 0.3 * s, 0, 0]} />)}
      </>
    );
  if (kind === "shell")
    return (
      <>
        <Piece d={["d", 0, -0.1, 0, 2.2, 1.4, 1.6, "#6B8E4E"]} />{[0, 1, 2].map((k) => <Piece key={k} d={["b", -0.6 + k * 0.6, 0.45, 0, 0.04, 0.4, 1.2, "#4E6B38"]} />)}
        <Piece d={["s", 1.3, 0.05, 0, 0.55, 0.45, 0.45, c]} />{eye(1.45, 0.15)}
        {[-1, 1].map((s) => [-0.6, 0.6].map((x) => <Piece key={`${s}${x}`} d={["s", x, -0.3, s * 0.75, 0.4, 0.3, 0.35, c]} />))}
      </>
    );
  if (kind === "ape")
    return (
      <>
        <Piece d={["s", 0, 0.1, 0, 1.3, 1.6, 1, c]} /><Piece d={["s", 0.15, 1.05, 0, 0.75, 0.7, 0.7, c]} /><Piece d={["s", 0.35, 0.95, 0, 0.45, 0.35, 0.5, "#B59A84"]} />{eye(0.42, 1.15)}
        {[-1, 1].map((s) => <Piece key={s} d={["h", 0.1, -0.2, s * 0.65, 0.32, 1.4, 0.32, c, s * 0.3, 0, 0]} />)}
        {[-1, 1].map((s) => <Piece key={s} d={["h", -0.1, -0.85, s * 0.3, 0.34, 0.8, 0.34, c]} />)}
      </>
    );
  return (
    <>
      <Piece d={["s", 0, 0, 0, 2.2, 1.05, 0.95, c]} />{fur && <Piece d={["s", 0, 0.05, 0, 2.45, 1.3, 1.15, "#EFE6D8"]} />}
      <Piece d={["s", 1.25, 0.35, 0, 0.8, 0.72, 0.7, c]} /><Piece d={["s", 1.62, 0.25, 0, 0.36, 0.3, 0.36, "#F2D2C0"]} />{eye(1.45, 0.48)}
      {[-1, 1].map((s) => <Piece key={s} d={["s", 1.05, 0.8, s * 0.25, 0.22, ears ? 0.7 : 0.3, ears ? 0.5 : 0.25, c, 0, 0, 0.3]} />)}
      {[-1, 1].map((s) => [-0.65, 0.65].map((x) => <Piece key={`${s}${x}`} d={["h", x, -0.65, s * 0.3, 0.26, 0.7, 0.26, c]} />))}
      <Piece d={["h", -1.25, 0.2, 0, 0.14, 0.8, 0.14, c, 0, 0, 0.9]} />
    </>
  );
}

type Organ = "gills" | "lungs" | "spiracles" | "skin";
/** Watch each animal take in air: [name, how, colour, body]. */
export const breathe = (items: [string, Organ, string, Body][], goal = "Choose an animal and watch the blue air dots. Where do they go in?"): Demo => ({
  goal, start: "Breathe", modes: items.map((i) => i[0]),
  scene: (t, m) => {
    const [, how, c, body] = items[m], wet = how === "gills";
    const spots: V3[] = how === "gills" ? [[0.7, 0.1, 0.38]] : how === "lungs" ? (body === "ape" ? [[0.45, 0.95, 0]] : [[1.62, 0.25, 0]]) : how === "spiracles" ? [-1, -0.5, 0, 0.5].map((x) => [x, -0.05, 0.42] as V3) : Array.from({ length: 8 }, (_, k) => [-1.2 + k * 0.35, 0.2 * Math.sin(k), 0.45] as V3);
    return (
      <>
        {wet ? <Glass p={[0, 1.6, 0]} s={[8, 2.8, 1.6]} c="#6CC4EA" o={0.35} /> : <Piece d={["b", 0, 0.1, 0, 9, 0.2, 1.6, "#C8E6A0"]} />}
        <group position={[0, 1.55, 0]}>
          <Live move={(g, s) => { const b = how === "lungs" ? 1 + Math.sin(s * 3) * 0.05 * (t() > 0 ? 1 : 0) : 1; g.scale.set(1, b, b); }}>
            <Critter kind={body} c={c} />
            {how === "gills" && [0, 1, 2].map((k) => <Piece key={k} d={["b", 0.7 - k * 0.12, 0.05, 0.36, 0.05, 0.55, 0.04, "#B3263A"]} />)}
            {how === "spiracles" && spots.map((p, k) => <Piece key={k} d={["s", p[0], p[1], p[2], 0.12, 0.12, 0.04, "#1D2733"]} />)}
            {how === "lungs" && [-1, 1].map((s) => <Live key={s} move={(g, k) => { g.scale.setScalar(1 + Math.sin(k * 3) * 0.15 * (t() > 0 ? 1 : 0)); }} p={[body === "ape" ? 0.1 : 0.6, body === "ape" ? 0.3 : 0.05, s * 0.2]}><Piece d={["s", 0, 0, 0.3, 0.6, 0.45, 0.35, "#F28CA8"]} /></Live>)}
          </Live>
          {Array.from({ length: 14 }, (_, k) => {
            const sp = spots[k % spots.length];
            return (
              <Live key={`${m}${k}`} move={(g, s) => {
                const u = (s * 0.45 + k / 14) % 1; g.visible = t() > 0.02;
                const from: V3 = how === "lungs" ? [3.2, body === "ape" ? 1.2 : 0.5, 0] : how === "gills" ? [2.6, 0.2, 0] : [sp[0] + jit(k) * 0.4, sp[1] + 1.1, sp[2] + 0.4];
                const to: V3 = how === "lungs" ? (body === "ape" ? [0.1, 0.3, 0.3] : [0.6, 0.05, 0.3]) : how === "gills" ? [0.7, -0.4, 0.6] : [sp[0], sp[1] - 0.2, 0];
                const mid = how === "gills" ? 0.6 : 1;
                const v = u < mid ? u / mid : 1;
                g.position.set(from[0] + (sp[0] - from[0]) * Math.min(1, v * 1.4) + (to[0] - sp[0]) * Math.max(0, v * 1.4 - 1) / 0.4, from[1] + (sp[1] - from[1]) * Math.min(1, v * 1.4) + (to[1] - sp[1]) * Math.max(0, v * 1.4 - 1) / 0.4, from[2] + (sp[2] - from[2]) * Math.min(1, v * 1.4));
              }}><Piece d={["s", 0, 0, 0, 0.12, 0.12, 0.12, "#2E86DE"]} /></Live>
            );
          })}
        </group>
        <Tag text={items[m][0]} p={[-3.6, 0.45, 1]} h={0.34} />
      </>
    );
  },
});

const Hopper = ({ c = "#6FB04F" }: { c?: string }) => (
  <>
    <Piece d={["s", 0, 0, 0, 0.9, 0.3, 0.3, c]} /><Piece d={["s", 0.5, 0.06, 0, 0.3, 0.28, 0.26, c]} /><Piece d={["s", 0.58, 0.12, 0.1, 0.06, 0.06, 0.04, "#1D2733"]} />
    {[-1, 1].map((s) => <Piece key={s} d={["b", -0.2, 0.1, s * 0.15, 0.7, 0.05, 0.05, "#4F8A2B", 0, 0, 0.5]} />)}
  </>
);
/** A grasshopper shut in a tank with a dish of water. */
export const jar = (): Demo => ({
  goal: "Shut the grasshopper in the tank with water, once with a sealed lid and once with holes in the lid. Watch the air dots and the grasshopper.", start: "Wait and watch", modes: ["Sealed lid", "Lid with holes"],
  scene: (t, m) => (
    <>
      {bench}
      <Glass p={[0, 1.55, 0]} s={[4, 2.6, 1.6]} o={0.22} />
      <Piece d={["b", 0, 2.92, 0, 4.2, 0.12, 1.8, "#5B6B7A"]} />
      {m === 1 && Array.from({ length: 7 }, (_, k) => <Piece key={k} d={["c", -1.5 + k * 0.5, 2.99, 0, 0.12, 0.02, 0.12, "#1D2733"]} />)}
      <Piece d={["c", 1.2, 0.33, 0.2, 0.9, 0.12, 0.7, "#FFFFFF"]} /><Piece d={["c", 1.2, 0.4, 0.2, 0.75, 0.06, 0.55, "#6CC4EA"]} />
      <Live move={(g, s) => { const weak = m === 0 ? span(t(), 0.35, 0.8) : 0; const hop = (1 - weak) * Math.abs(Math.sin(s * 3)) * 0.7; g.position.set(-0.8 + Math.sin(s * 0.7) * 0.6 * (1 - weak), 0.45 + hop, 0.2); g.rotation.z = weak * 3.0; }}><Hopper /></Live>
      {Array.from({ length: 16 }, (_, k) => <Live key={`${m}${k}`} move={(g, s) => { const left = m === 0 ? 1 - span(t(), 0.05, 0.75) : 1; g.visible = k / 16 < left; g.position.set(-1.7 + ((k * 0.37 + s * 0.08) % 1) * 3.4, 0.7 + ((k * 0.61) % 1) * 2, jit(k) * 1.2); }}><Piece d={["s", 0, 0, 0, 0.1, 0.1, 0.1, "#2E86DE"]} /></Live>)}
      <Tag text="air" p={[-2.7, 2.4, 0.4]} h={0.26} bg="#DCEBFA" /><Tag text="water" p={[1.2, 0.05, 1]} h={0.26} />
    </>
  ),
});

/** Walk from green leaves onto brown bark: [name, colour, changes colour?]. */
export const blend = (items: [string, string, 0 | 1][], goal = "Choose an animal and let it walk from the green leaves onto the brown bark. Can you still spot it?"): Demo => ({
  goal, start: "Walk", modes: items.map((i) => i[0]),
  scene: (t, m) => {
    const [, c, shifts] = items[m];
    const col = new THREE.Color();
    return (
      <>
        <Piece d={["b", -2.4, 1.3, -0.3, 5, 2.4, 0.2, "#5DB04A"]} /><Piece d={["b", 2.4, 1.3, -0.3, 5, 2.4, 0.2, "#7A4E2A"]} />
        {Array.from({ length: 10 }, (_, k) => <Piece key={k} d={["s", -4.4 + (k % 5) * 0.9, 0.6 + Math.floor(k / 5) * 1.2, -0.15, 0.8, 0.45, 0.1, "#4A9A3A", 0, 0, k]} />)}
        {Array.from({ length: 6 }, (_, k) => <Piece key={k} d={["b", 0.6 + k * 0.7, 1.3, -0.18, 0.08, 2.2, 0.05, "#5E3A1E"]} />)}
        <Live move={(g, s) => {
          const x = -3.8 + t() * 7.4; g.position.set(x, 1.3 + Math.sin(s * 6) * 0.03, 0);
          const u = shifts ? span(x, -0.4, 1.4) : 0;
          col.set(c).lerp(new THREE.Color(x < 0 ? "#5DB04A" : "#7A4E2A"), shifts ? (x < 0 ? 0.85 : u * 0.85) : 0);
          g.traverse((o) => { const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (mat?.color && o.userData.skin) mat.color.copy(col); });
        }}>
          <group>{([["s", 0, 0, 0, 1.2, 0.42, 0.35], ["s", 0.7, 0.05, 0, 0.42, 0.34, 0.3], ["b", -0.9, -0.05, 0, 0.9, 0.08, 0.08]] as const).map((d, k) => <mesh key={k} userData={{ skin: true }} position={[d[1], d[2], d[3]]} scale={[d[4], d[5], d[6]]}>{d[0] === "s" ? <sphereGeometry args={[0.5, 18, 12]} /> : <boxGeometry />}<meshStandardMaterial color={c} /></mesh>)}<Piece d={["s", 0.8, 0.12, 0.13, 0.07, 0.07, 0.05, "#1D2733"]} /></group>
        </Live>
        <Tag text={items[m][0]} p={[0, 2.95, 0.3]} h={0.3} />
      </>
    );
  },
});

/** Try body features at a hot place X and a cold place Y: [feature, holds heat −1…1, saves water −1…1]. */
export const comfort = (features: [string, number, number][], goal = "Give the animal one feature and let it live a day at hot place X and at cold place Y. Keep both bars in the green band."): Demo => ({
  goal, start: "Live a day", modes: features.map((f) => f[0]),
  scene: (t, m) => {
    const [, heat, water] = features[m];
    const places: [string, number, number, string][] = [["Place X", 0.75, -0.7, "#F5D08A"], ["Place Y", -0.75, 0, "#E8F2FA"]];
    return (
      <>
        {places.map(([n, hot, dry, g], i) => {
          const x = i ? 2.6 : -2.6, bodyHeat = hot + (hot > 0 ? Math.max(0, heat) * 0.2 - Math.max(0, -heat) * 0.6 : heat * 0.85 - Math.max(0, -heat) * 0.2), bodyWater = dry + water * 0.75;
          return (
            <group key={n} position={[x, 0, 0]}>
              <Piece d={["b", 0, 0.1, 0, 4.6, 0.2, 1.8, g]} />
              {i ? Array.from({ length: 10 }, (_, k) => <Live key={k} move={(o, s) => { o.position.set(jit(k) * 4, 2.8 - ((s * 0.3 + k / 10) % 1) * 2.6, jit(k + 3)); }}><Piece d={["s", 0, 0, 0, 0.12, 0.12, 0.12, "#FFFFFF"]} /></Live>) : <><Piece d={["s", 1.7, 2.75, -0.6, 0.7, 0.7, 0.4, "#FFC928"]} /><Halo position={[1.7, 2.75, -0.2]} size={1.6} color="#FFD66B" /></>}
              {i ? <Piece d={["k", -1.6, 0.9, -0.6, 1.4, 1.6, 1.2, "#FFFFFF"]} /> : <Piece d={["s", -1.7, 0.4, -0.5, 1.4, 0.6, 1, "#E9C27A"]} />}
              <group position={[-0.7, 0.85, 0.1]} scale={0.5}><Critter kind="four" c="#C9A27A" fur={heat > 0.3} ears={heat < -0.3} /></group>
              {([["heat", bodyHeat, "#E2483D", 0.75], ["water", bodyWater, "#2E86DE", 1.6]] as const).map(([bn, v, c, bx]) => (
                <group key={bn} position={[bx, 0.3, 0.3]}>
                  <Piece d={["b", 0, 1.2, -0.06, 0.4, 2.4, 0.06, "#FFFFFF"]} /><Piece d={["b", 0, 1.2, -0.02, 0.42, 0.5, 0.04, "#BDE5C4"]} />
                  <Live move={(o) => { o.position.y = 1.2 + t() * Math.max(-1, Math.min(1, v)) * 1.1; }}><Piece d={["b", 0, 0, 0.02, 0.44, 0.1, 0.06, c]} /></Live>
                  <Tag text={bn} p={[0, -0.02, 0.15]} h={0.26} />
                </group>
              ))}
              <Tag text={n} p={[-0.6, 2.45, 0.6]} h={0.34} bg={i ? "#DCEBFA" : "#FCE3B5"} />
            </group>
          );
        })}
      </>
    );
  },
});

type Ride = "wing" | "hair" | "hook" | "float" | "heavy";
/** Seeds on a plant by a stream: [name, colour, what they have]. */
export const disperse = (seeds: [string, string, Ride][], goal = "Choose wind, water or an animal and let the seeds go. Which seeds travel far, and how?"): Demo => ({
  goal, start: "Let them go", modes: ["Wind blows", "Stream flows", "Animal walks past"],
  scene: (t, m) => (
    <>
      <Piece d={["b", -1.5, 0.1, 0, 7.6, 0.2, 1.9, "#A7D07A"]} /><Piece d={["b", 3.7, 0.02, 0, 3.2, 0.06, 1.9, "#58B7DB"]} />
      {m === 0 && <Live p={[-4.8, 2, 0]} move={(g, s) => { g.rotation.x = s * 9; }}>{[0, 1, 2].map((k) => <Piece key={k} d={["b", 0, Math.cos(k * 2.1) * 0.35, Math.sin(k * 2.1) * 0.35, 0.05, 0.65, 0.26, "#2E86AB", -k * 2.1]} />)}</Live>}
      {m === 2 && <Live move={(g, s) => { g.position.set(-4.5 + t() * 9, 0.2, 0.7); g.rotation.z = Math.sin(s * 10) * 0.03; }}><Piece d={["s", 0, 0.65, 0, 1.4, 0.7, 0.6, "#B07A44"]} /><Piece d={["s", 0.8, 0.85, 0, 0.5, 0.45, 0.42, "#B07A44"]} />{[-0.45, 0.45].map((x) => <Piece key={x} d={["c", x, 0.25, 0, 0.14, 0.5, 0.14, "#8A5A34"]} />)}</Live>}
      {seeds.map(([n, c, ride], i) => {
        const x0 = -3.4 + i * 0.85, z = -0.5 + (i % 2) * 0.6;
        return (
          <group key={n}>
            <Piece d={["c", x0, 0.9, z, 0.1, 1.6, 0.1, "#5B8F3A"]} />{[-1, 1].map((s) => <Piece key={s} d={["s", x0 + s * 0.22, 1.35, z, 0.5, 0.18, 0.26, "#5DB04A", 0, 0, s * 0.5]} />)}
            {Array.from({ length: 3 }, (_, k) => (
              <Live key={`${m}${k}`} move={(g, s) => {
                const u = span(t(), 0.05 + k * 0.08, 0.6 + k * 0.1);
                let x = x0, y = 1.75 - k * 0.2, zz = z;
                if (m === 0) { const far = ride === "wing" || ride === "hair" ? 5.5 : ride === "float" ? 0.6 : 0.2; x = x0 + u * far + k * 0.3; y = (1.75 - k * 0.2) * (1 - u) + 0.25 + Math.sin(u * 3.14) * (far > 1 ? 0.8 : 0) + (far > 1 && u < 1 ? Math.sin(s * 3 + k) * 0.08 : 0); }
                else if (m === 1) { const drop = span(t(), 0.05 + k * 0.05, 0.25 + k * 0.05), go = span(t(), 0.3, 1), floats = ride === "float" || ride === "wing" || ride === "hair"; x = x0 + drop * (2.5 + k * 0.25 + i * 0.12 - x0) + (floats ? go * 2.3 : 0); y = drop < 1 ? 1.75 - drop * 1.6 : floats ? 0.1 + Math.sin(s * 3 + k) * 0.03 : -0.2; if (!floats) { x = x0 + drop * 0.3; y = 1.75 - drop * 1.6; } }
                else { const dogX = -4.5 + t() * 9, touch = ride === "hook" && dogX > x0 - 0.3; x = touch ? dogX + 0.1 + k * 0.15 : x0 + span(t(), 0.5, 0.7) * 0.2; y = touch ? 1.1 + k * 0.1 : 1.75 - k * 0.2 - span(t(), 0.5, 0.7) * 1.5; zz = touch ? 0.95 : z; }
                g.position.set(x, y, zz);
              }}>
                <group scale={1.5}>
                  <Piece d={["s", 0, 0, 0, 0.2, 0.18, 0.18, c]} />
                  {ride === "wing" && <Piece d={["s", 0.22, 0.08, 0, 0.45, 0.05, 0.22, "#D9C9A0"]} />}
                  {ride === "hair" && <Piece d={["s", 0, 0.18, 0, 0.42, 0.25, 0.42, "#F4F4F0"]} />}
                  {ride === "hook" && [0, 1, 2, 3, 4, 5].map((q) => <Piece key={q} d={["k", Math.cos(q * 1.05) * 0.13, Math.sin(q * 1.05) * 0.13, 0, 0.06, 0.12, 0.06, "#6B4427", 0, 0, q * 1.05 - 1.5708]} />)}
                </group>
              </Live>
            ))}
            <Tag text={n} p={[x0, 0.25, 1.05 + (i % 2) * 0.35]} h={0.22} />
          </group>
        );
      })}
    </>
  ),
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** A year on a farm: [crop, month sown 0…11, months it grows]. */
export const seasons = (crops: [string, number, number][], goal = "Choose a crop and run the year. Watch when it is sown, and whether the rain clouds or the cold come with it."): Demo => ({
  goal, start: "Run the year", modes: crops.map((c) => c[0]),
  scene: (t, m) => {
    const [, sow, grow] = crops[m], month = () => Math.min(11.99, t() * 12);
    const age = () => { const d = (month() - sow + 12) % 12; return d <= grow ? d / grow : 0; };
    return (
      <>
        {MONTHS.map((n, k) => {
          const rain = k >= 5 && k <= 8, cold = k >= 10 || k <= 1;
          return (
            <group key={n} position={[-4.4 + k * 0.8, 2.55, -0.2]}>
              <Live move={(g) => { const on = Math.floor(month()) === k; g.scale.setScalar(on ? 1.15 : 1); g.position.z = on ? 0.2 : 0; }}>
                <Piece d={["r", 0, 0, 0, 0.74, 0.46, 0.1, rain ? "#9CC7E8" : cold ? "#E4ECF5" : "#F7E2A8"]} />
                {k === sow && <Piece d={["r", 0, 0, -0.03, 0.84, 0.56, 0.08, "#2E9E5B"]} />}
                <Tag text={n} p={[0, 0, 0.12]} h={0.22} />
              </Live>
            </group>
          );
        })}
        <Live move={(g) => { const k = Math.floor(month()); g.visible = k >= 5 && k <= 8; }}>{Array.from({ length: 14 }, (_, k) => <Live key={k} move={(g, s) => { g.position.set(-4 + (k % 7) * 1.3, 1.9 - ((s * 0.8 + k / 14) % 1) * 1.7, jit(k)); }}><Piece d={["s", 0, 0, 0, 0.07, 0.18, 0.07, "#2E86DE"]} /></Live>)}<Piece d={["s", -1, 2.05, -0.8, 2.6, 0.5, 0.8, "#C8D2DA"]} /><Piece d={["s", 1.8, 2, -0.8, 2.2, 0.45, 0.8, "#C8D2DA"]} /></Live>
        <Piece d={["b", 0, 0.15, 0, 9.6, 0.3, 1.8, "#8A5A34"]} />
        {Array.from({ length: 10 }, (_, k) => <Swell key={`${m}${k}`} up p={[-4 + k * 0.9, 0.3, 0]} by={() => Math.max(0.001, age())}><Piece d={["c", 0, 0.55, 0, 0.12, 1.1, 0.12, "#5B9A3A"]} /><Piece d={["s", 0.15, 0.85, 0, 0.45, 0.16, 0.2, "#6FBF4A", 0, 0, 0.5]} /><Piece d={["s", -0.15, 0.6, 0, 0.45, 0.16, 0.2, "#6FBF4A", 0, 0, -0.5]} /><Piece d={["s", 0, 1.15, 0, 0.22, 0.3, 0.22, "#E3C25A"]} /></Swell>)}
      </>
    );
  },
});

/** An amoeba reaches round a bit of food and takes it in. */
export const engulf = (): Demo => ({
  goal: "Put a bit of food near the amoeba and watch its edges. How does the food get inside?", start: "Watch",
  scene: (t) => {
    const u = () => span(t(), 0.1, 0.7);
    return (
      <group position={[0, 1.55, 0]}>
        <Piece d={["c", 0, 0, -0.4, 8.6, 0.06, 3.2, "#E6F4FA", 1.5708]} />
        <Live move={(g, s) => g.scale.set(1 + Math.sin(s * 1.5) * 0.03, 1 + Math.cos(s * 1.3) * 0.03, 1)}><mesh><sphereGeometry args={[1.1, 32, 24]} /><meshPhysicalMaterial color="#B8E0B0" transparent opacity={0.7} roughness={0.4} /></mesh><Piece d={["s", -0.3, 0.1, 0.3, 0.5, 0.45, 0.3, "#5B7A3A"]} /></Live>
        {[-1, 1].map((s) => <Live key={s} p={[0.9, s * 0.4, 0]} move={(g) => { const v = u(); g.position.set(0.9 + v * 0.9, s * (0.4 + v * 0.25 - span(t(), 0.6, 0.85) * 0.55), 0); g.rotation.z = s * (0.6 - v * 1.1); }}><Piece d={["h", 0.4, 0, 0, 0.45, 1.3, 0.4, "#B8E0B0", 0, 0, 1.5708]} /></Live>)}
        <Live move={(g) => { const v = span(t(), 0.65, 1); g.position.set(2.1 - v * 1.7, 0, 0.1); g.scale.setScalar(1 - v * 0.3); }}><Piece d={["s", 0, 0, 0, 0.42, 0.42, 0.42, "#C9752B"]} /><Live move={(g) => { g.visible = t() > 0.85; }}><mesh><sphereGeometry args={[0.32, 18, 14]} /><meshBasicMaterial color="#7FC4E8" transparent opacity={0.4} /></mesh></Live></Live>
        <Tag text="amoeba" p={[-1.5, -1.3, 0.3]} h={0.27} /><Tag text="food bit" p={[2.4, -0.7, 0.3]} h={0.27} />
      </group>
    );
  },
});

/** Water and food moving inside a stem. */
export const flow = (): Demo => ({
  goal: "Light the leaves and water the roots. Follow the blue water dots and the orange food dots. Which way does each go?", start: "Run the plant",
  scene: (t) => (
    <>
      <Piece d={["r", 0, 2, -0.9, 10, 3.8, 0.12, "#FFFFFF"]} />
      <Piece d={["b", 0, 0.25, 0, 10.6, 0.5, 1.8, "#8A5A34"]} />
      <Piece d={["r", 0, 2, -0.3, 4.6, 3.2, 0.5, "#9CCB6A"]} />
      {[-1.2, 1.2].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <Glass p={[0, 1.9, 0]} s={[1, 2.9, 0.8]} c={i ? "#F7D9A8" : "#BFE3F5"} o={0.5} />
          {Array.from({ length: 10 }, (_, k) => (
            <Live key={k} move={(g, s) => {
              const u = ((s * 0.35 + k / 10) % 1), up = i === 0 || k % 2 === 0;
              g.visible = t() > 0.03; g.position.set(jit(k) * 0.5, up ? 0.5 + u * 2.8 : 3.3 - u * 2.8, 0.1);
            }}><Piece d={["s", 0, 0, 0, 0.17, 0.17, 0.17, i ? "#F28C28" : "#2E86DE"]} /></Live>
          ))}
          <Tag text={i ? "phloem" : "xylem"} p={[0, 3.55, 0.3]} h={0.28} />
        </group>
      ))}
      <Piece d={["s", -3.6, 3.3, 0, 1.6, 0.55, 0.3, "#5DB04A", 0, 0, 0.4]} /><Piece d={["s", 3.6, 3.3, 0, 1.6, 0.55, 0.3, "#5DB04A", 0, 0, -0.4]} />
      <Piece d={["s", 4, 0.75, 0.4, 0.7, 0.5, 0.5, "#E9D6A0"]} /><Tag text="leaves" p={[-3.6, 2.75, 0.4]} h={0.26} /><Tag text="roots" p={[-3.8, 0.7, 0.95]} h={0.26} /><Tag text="fruit" p={[4, 0.25, 0.95]} h={0.26} />
    </>
  ),
});

/* ── forces and motion ── */

type Shape = "flat" | "round" | "stream";
/** Drop the same shape through three fluids: modes are shapes. */
export const drag = (goal = "Choose a shape and drop it through air, water and thick syrup. Which falls slowest, and does the shape matter?"): Demo => ({
  goal, start: "Drop them", modes: ["Flat plate", "Ball", "Streamlined"],
  scene: (t, m) => {
    const shape: Shape = (["flat", "round", "stream"] as const)[m], k = [3, 1.6, 1][m];
    return (
      <>
        {([["Air", "#FFFFFF", 0.05, 0.1], ["Water", "#6CC4EA", 1, 0.45], ["Syrup", "#D99A2B", 3.5, 0.6]] as const).map(([n, c, thick, o], i) => {
          const x = -3 + i * 3, speed = 1 / (1 + thick * k * 0.9);
          return (
            <group key={n} position={[x, 0, 0]}>
              <Piece d={["c", 0, 0.12, 0, 1.9, 0.24, 1.5, "#5B6B7A"]} /><Glass p={[0, 1.45, 0]} s={[1.6, 2.5, 1.2]} c={c} o={o} />
              <Live move={(g) => { const y = 2.5 - Math.min(1, t() * speed * 1.6) * 2.1; g.position.set(0, y, 0); }}>
                {shape === "flat" ? <Piece d={["c", 0, 0, 0, 1, 0.06, 1, "#E2483D"]} /> : shape === "round" ? <Piece d={["s", 0, 0, 0, 0.5, 0.5, 0.5, "#E2483D"]} /> : <Piece d={["k", 0, 0, 0, 0.42, 0.9, 0.42, "#E2483D", 3.1416]} />}
              </Live>
              <Tag text={n} p={[0, 0.12, 0.85]} h={0.3} />
            </group>
          );
        })}
      </>
    );
  },
});

/** Tilt a ramp under two blocks; A slips at 30°, B at 40°, whatever their masses. */
export const ramp = (): Demo => ({
  goal: "Tilt the board slowly and watch when each block starts to slide. Then change the masses and tilt again.", start: "Tilt the board", modes: ["A heavier", "Same mass", "B heavier"],
  scene: (t, m) => {
    const ang = () => t() * 50 * (Math.PI / 180);
    const blocks: [string, number, number, string][] = [["A", 30, -0.6, "#E9A84C"], ["B", 40, 0.6, "#5B9BD5"]];
    const size = (b: number) => (m === 1 ? 0.6 : (m === 0) === (b === 0) ? 0.8 : 0.48);
    return (
      <>
        <Piece d={["b", 0, 0.05, 0, 10.6, 0.1, 2.2, "#AEB9C4"]} /><Piece d={["b", -3.2, 0.15, 0, 0.4, 0.2, 2, "#5B6B7A"]} />
        <Live p={[-3.2, 0.28, 0]} move={(g) => { g.rotation.z = ang(); }}>
          <Piece d={["b", 2.3, 0, 0, 4.6, 0.14, 2.2, "#C98F52"]} />
          {blocks.map(([n, slip, z, c], b) => (
            <Live key={`${m}${n}`} move={(g) => { const deg = t() * 50, go = Math.max(0, deg - slip) / 10; g.position.set(Math.max(0.4, 3.9 - go * go * 4.5), 0.07 + size(b) / 2, z); }}>
              <Piece d={["r", 0, 0, 0, size(b), size(b), size(b), c]} /><Tag text={n} p={[0, 0, size(b) / 2 + 0.05]} h={0.26} />
            </Live>
          ))}
        </Live>
        <Live p={[3.4, 2.5, 0.5]} move={(g) => { g.scale.setScalar(1); }}><Piece d={["c", 0, 0, 0, 1.2, 0.06, 1.2, "#FFFFFF", 1.5708]} /><Live move={(g) => { g.rotation.z = ang(); }}><Piece d={["b", -0.25, 0, 0.05, 0.5, 0.04, 0.02, "#E2483D"]} /></Live><Piece d={["b", -0.25, 0, 0.05, 0.5, 0.03, 0.02, "#1D2733"]} /></Live>
        <Tag text="tilt: 0° to 50°" p={[3.4, 1.75, 0.5]} h={0.26} />
      </>
    );
  },
});

/** A car speeding up steadily from v0 to v1 (m/s) over `metres`. A flag drops every second. */
export const drive = (v0: number, v1: number, metres: number, tick: number, goal: string, kmh = false): Demo => {
  const secs = (2 * metres) / (v0 + v1 || 1), a = (v1 - v0) / secs, L = 9;
  const pos = (s: number) => (v0 * s + 0.5 * a * s * s) / metres;
  return {
    goal, start: "Drive",
    scene: (t) => (
      <>
        <Piece d={["b", 0, 0.05, 0, 10.6, 0.1, 1.8, "#5F6B75"]} />{Array.from({ length: 12 }, (_, k) => <Piece key={k} d={["b", -5 + k * 0.9, 0.11, 0, 0.45, 0.02, 0.08, "#FFFFFF"]} />)}
        {Array.from({ length: Math.floor(metres / tick) + 1 }, (_, k) => <group key={k} position={[-4.5 + ((k * tick) / metres) * L, 0, -0.75]}><Piece d={["b", 0, 0.35, 0, 0.04, 0.6, 0.04, "#1D2733"]} />{(k === 0 || (k * tick) % (tick * Math.max(1, Math.round(metres / tick / 5))) === 0) && <Tag text={`${k * tick} m`} p={[0, 0.8, 0]} h={0.2} />}</group>)}
        {Array.from({ length: Math.ceil(secs) + 1 }, (_, k) => <Live key={k} move={(g) => { g.visible = t() * secs >= k && k <= secs; }}><group position={[-4.5 + Math.min(1, pos(k)) * L, 0, 0.75]}><Piece d={["b", 0, 0.4, 0, 0.03, 0.7, 0.03, "#E4572E"]} /><Piece d={["b", 0.15, 0.68, 0, 0.3, 0.18, 0.02, "#E4572E"]} /><Tag text={`${k} s`} p={[0, 0.95, 0]} h={0.2} /></group></Live>)}
        <Live move={(g) => { g.position.set(-4.5 + Math.min(1, pos(t() * secs)) * L, 0.1, 0); }}>
          <Piece d={["r", 0, 0.35, 0, 1.2, 0.4, 0.7, "#2E86AB"]} /><Piece d={["r", -0.1, 0.65, 0, 0.6, 0.3, 0.6, "#BFE3F5"]} />{[-0.4, 0.4].map((x) => <Piece key={x} d={["c", x, 0.14, 0, 0.3, 0.75, 0.3, "#1D2733", 1.5708]} />)}
        </Live>
        <Dial p={[3.6, 2.6, 0.3]} v={() => (v0 + a * t() * secs) / (Math.max(v1, v0) * 1.25)} label={kmh ? `speed (0 to ${Math.round(Math.max(v1, v0) * 1.25 * 3.6)} km/h)` : `speed (0 to ${Math.round(Math.max(v1, v0) * 1.25)} m/s)`} />
      </>
    ),
  };
};

/** Throw a ball straight up at speed U or 2U and mark the top. */
export const toss = (): Demo => ({
  goal: "Throw the ball straight up at speed U, then at twice that speed. Compare where each one stops rising.", start: "Throw", modes: ["Speed U", "Speed 2U"],
  scene: (t, m) => {
    const top = m ? 3.2 : 0.8;
    return (
      <>
        <Piece d={["b", 0, 0.05, 0, 10.6, 0.1, 1.8, "#A7D07A"]} />
        <Piece d={["b", 1.4, 1.95, -0.4, 0.08, 3.8, 0.08, "#FFFFFF"]} />{Array.from({ length: 9 }, (_, k) => <group key={k}><Piece d={["b", 1.55, 0.3 + k * 0.4, -0.4, 0.3, 0.03, 0.03, "#1D2733"]} /><Tag text={`${k}`} p={[1.95, 0.3 + k * 0.4, -0.35]} h={0.18} /></group>)}
        <Live move={(g) => { const u = Math.min(1, t() * 1.25), h = top * (1 - (1 - u) * (1 - u)); g.position.set(0, 0.5 + h, 0); }}><Piece d={["s", 0, 0, 0, 0.45, 0.45, 0.45, "#E2483D"]} /></Live>
        <Live move={(g) => { g.visible = t() > 0.8; }}><Piece d={["b", 0.6, 0.5 + top, 0, 1.4, 0.04, 0.04, "#E2483D"]} /></Live>
        <Piece d={["h", -0.7, 0.9, 0, 0.36, 1.2, 0.36, "#E9A84C"]} /><Piece d={["s", -0.7, 1.75, 0, 0.42, 0.42, 0.4, "#C98F62"]} />
        <Tag text="height marks" p={[2.6, 3.9, -0.3]} h={0.22} />
      </>
    );
  },
});

/** A cart pushed steadily; its momentum bar goes from p0 to p1 in `secs` seconds. */
export const momentum = (p0: number, p1: number, secs: number, goal: string): Demo => ({
  goal, start: "Push",
  scene: (t) => {
    const top = Math.max(p1, 10) * 1.25;
    return (
      <>
        <Piece d={["b", 0, 0.05, 0, 10.6, 0.1, 1.8, "#AEB9C4"]} />
        <Live move={(g) => { const v = (p0 + (p1 - p0) * t()) / top; g.position.set(-4 + t() * (1.5 + v * 3), 0.1, 0); }}>
          <Piece d={["r", 0, 0.55, 0, 1.3, 0.7, 0.8, "#E9A84C"]} />{[-0.4, 0.4].map((x) => <Piece key={x} d={["c", x, 0.16, 0, 0.32, 0.9, 0.32, "#38424D", 1.5708]} />)}
          <Arrow p={[-1.6, 0.55, 0]} len={0.9} c="#1F9D55" />
        </Live>
        <group position={[3.4, 0.3, 0.3]}>
          <Piece d={["b", 0, 1.4, -0.06, 0.6, 2.8, 0.06, "#FFFFFF"]} />
          <Live move={(g) => { g.scale.y = Math.max(0.001, (p0 + (p1 - p0) * t()) / top); }}><Piece d={["b", 0, 1.4, 0, 0.5, 2.8, 0.08, "#8E5EA2"]} /></Live>
          {[p0, p1].map((p) => <group key={p}><Piece d={["b", 0.45, (p / top) * 2.8, 0, 0.3, 0.03, 0.03, "#1D2733"]} /><Tag text={`${p}`} p={[0.85, (p / top) * 2.8, 0]} h={0.2} /></group>)}
          <Tag text="momentum (kg m/s)" p={[0, -0.1, 0.1]} h={0.22} />
        </group>
        <group position={[1.5, 2.6, 0.3]}><Piece d={["c", 0, 0, 0, 1, 0.06, 1, "#FFFFFF", 1.5708]} /><Live move={(g) => { g.rotation.z = -t() * Math.PI * 2 * (secs / 12); }}><Piece d={["b", 0, 0.2, 0.05, 0.04, 0.4, 0.02, "#E2483D"]} /></Live><Tag text={`clock: ${secs} s in all`} p={[0, -0.7, 0]} h={0.2} /></group>
      </>
    );
  },
});

/** A ball goes round a ring at one speed; its velocity arrow is drawn as it goes. */
export const roundabout = (): Demo => ({
  goal: "Send the ball round the ring at a steady speed. Watch the green arrow: its length and the way it points.", start: "Go round",
  scene: (t) => (
    <group position={[0, 1.6, 0]}>
      <Piece d={["t", 0, 0, -0.2, 2.7, 0.08, 1, "#8FA3B5"]} />
      <Live move={(g) => { const a = t() * Math.PI * 2; g.position.set(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0); g.rotation.z = a + Math.PI / 2; }}>
        <Piece d={["s", 0, 0, 0, 0.36, 0.36, 0.36, "#E2483D"]} /><Arrow p={[0, 0, 0.1]} len={1.1} c="#1F9D55" />
      </Live>
      {Array.from({ length: 8 }, (_, k) => <Live key={k} move={(g) => { g.visible = t() >= k / 8; }}><group position={[Math.cos((k / 8) * 6.283) * 1.35, Math.sin((k / 8) * 6.283) * 1.35, -0.05]} rotation={[0, 0, (k / 8) * 6.283 + Math.PI / 2]}><Arrow p={[0, 0, 0]} len={0.7} c="#A6D9B8" /></group></Live>)}
      <Tag text="centre" p={[0, 0, 0]} h={0.24} />
    </group>
  ),
});

/** Push a still ball, hit a rolling one from the side, squeeze clay. */
export const forceToy = (): Demo => ({
  goal: "Try each push. What does the force change each time?", start: "Push", modes: ["Push a still ball", "Hit a rolling ball from the side", "Squeeze a clay ball"],
  scene: (t, m) => (
    <>
      <Piece d={["b", 0, 0.05, 0, 10.6, 0.1, 1.8, "#A7D07A"]} />
      {m === 0 && <Live move={(g) => { const u = span(t(), 0.2, 1); g.position.set(-2 + u * u * 6, 0.45, 0); }}><Piece d={["s", 0, 0, 0, 0.7, 0.7, 0.7, "#E2483D"]} /></Live>}
      {m === 1 && <Live move={(g) => { const u = t(); const x = -4 + u * 7, turn = Math.max(0, u - 0.45); g.position.set(x - turn * 3, 0.45, -turn * 5); }}><Piece d={["s", 0, 0, 0, 0.7, 0.7, 0.7, "#E2483D"]} /></Live>}
      {m === 2 && <Live move={(g) => { const u = span(t(), 0.2, 0.8); g.position.set(0, 0.45 - u * 0.25, 0); g.scale.set(1 + u * 0.8, 1 - u * 0.65, 1 + u * 0.8); }}><Piece d={["s", 0, 0, 0, 0.8, 0.8, 0.8, "#C96FA8"]} /></Live>}
      <Live move={(g) => { const u = span(t(), 0.05, 0.25) * (1 - span(t(), 0.3, 0.4)); g.visible = u > 0; g.position.set(m === 0 ? -2.9 + u * 0.4 : m === 1 ? -0.85 : 0, m === 2 ? 1.5 - u * 0.6 : 0.6, m === 1 ? 1.2 - u * 0.4 : 0); g.rotation.z = m === 2 ? -1.5708 : 0; g.rotation.y = m === 1 ? 1.5708 : 0; }}><Arrow p={[0, 0, 0]} len={0.8} c="#1F9D55" /></Live>
    </>
  ),
});

/** Push the plunger into a syringe of each thing: [name, colour, squashes 0…1]. */
export const syringe = (items: [string, string, number][], goal = "Seal each syringe and press the plunger hard. How far does it go in?"): Demo => ({
  goal, start: "Press",
  scene: (t) => items.map(([n, c, give], i) => (
    <group key={n} position={[0, 2.25 - i * 0.9, i * 0.3 - 0.4]}>
      <Glass p={[0, 0, 0]} s={[4.2, 0.7, 0.7]} o={0.35} /><Piece d={["c", 2.15, 0, 0, 0.12, 0.3, 0.12, "#8FA3B5", 0, 0, 1.5708]} />
      <Live move={(g) => { const u = t() * give * 2.8; g.position.x = -2 + u; }}><Piece d={["b", 0, 0, 0, 0.1, 0.62, 0.62, "#38424D"]} /><Piece d={["c", -1, 0, 0, 0.12, 2, 0.12, "#5B6B7A", 0, 0, 1.5708]} /><Piece d={["c", -2, 0, 0, 0.5, 0.08, 0.5, "#5B6B7A", 0, 0, 1.5708]} /></Live>
      {Array.from({ length: 14 }, (_, k) => <Live key={k} move={(g) => { const left = -1.9 + t() * give * 2.8, f = (k % 7) / 7; g.position.set(left + 0.15 + f * (2 - left - 0.15) + jit(k) * 0.08, (Math.floor(k / 7) - 0.5) * 0.3, jit(k + 2) * 0.3); }}><Piece d={["s", 0, 0, 0, c === "#FFFFFF" ? 0.1 : 0.16, c === "#FFFFFF" ? 0.1 : 0.16, 0.16, c === "#FFFFFF" ? "#7FB3D5" : c]} /></Live>)}
      <Tag text={n} p={[-3.9, 0, 0.4]} h={0.27} />
    </group>
  )),
});

/** A gas in a cylinder: [mode, squeeze 0…1, cold 0…1]. It turns liquid only when packed close and slow. */
export const gasBox = (modes: [string, number, number][], goal = "Squeeze the gas, cool it, or do both. Watch how close and how fast the particles get."): Demo => ({
  goal, start: "Do it", modes: modes.map((m) => m[0]),
  scene: (t, m) => {
    const [, sq, cold] = modes[m], liquid = sq > 0.6 && cold > 0.6;
    const room = () => 1 - t() * sq * 0.65, speed = () => 1 - t() * cold * 0.9;
    return (
      <>
        {bench}
        <Glass p={[0, 1.55, 0]} s={[3.2, 2.6, 1.6]} c={cold > 0.5 ? "#D6ECFA" : "#F4F7FA"} o={0.35} />
        <Live move={(g) => { g.position.y = 0.3 + 2.55 * room(); }}><Piece d={["b", 0, 0, 0, 3.1, 0.14, 1.5, "#5B6B7A"]} /><Piece d={["c", 0, 0.6, 0, 0.16, 1.2, 0.16, "#5B6B7A"]} /></Live>
        {cold > 0 && Array.from({ length: 8 }, (_, k) => <Live key={k} move={(g, s) => { g.visible = t() > 0.05; g.position.set(-2.1 + ((k % 2) * 4.2), 0.5 + ((s * 0.4 + k / 8) % 1) * 2.4, 0.4); }}><Piece d={["s", 0, 0, 0, 0.12, 0.12, 0.12, "#A9D6F5"]} /></Live>)}
        {Array.from({ length: 22 }, (_, k) => <Live key={`${m}${k}`} move={(g, s) => {
          const h = 2.5 * room(), sp = speed(), drop = liquid ? span(t(), 0.7, 0.95) : 0;
          const fx = Math.sin(s * 2.3 * sp + k * 1.7), fy = Math.cos(s * 1.9 * sp + k * 2.3);
          g.position.set(fx * 1.35 * (1 - drop * 0.55) + (liquid ? jit(k) * drop * 1.2 : 0), 0.45 + (fy * 0.5 + 0.5) * Math.max(0.1, h - 0.3) * (1 - drop) + drop * ((k % 3) * 0.14), jit(k + 1) * 1.1 * (1 - drop * 0.5));
        }}><Piece d={["s", 0, 0, 0, 0.2, 0.2, 0.2, "#8E5EA2"]} /></Live>)}
        {cold > 0 && <Tag text="cooling" p={[2.6, 2.6, 0.5]} h={0.26} bg="#DCEBFA" />}{sq > 0 && <Tag text="squeezing" p={[2.6, 3.1, 0.5]} h={0.26} bg="#F4E4F7" />}
      </>
    );
  },
});

/** Liquid air warming up: each gas leaves when it reaches its own boiling point (°C). */
export const still = (gases: [string, number, string][], goal = "Let the liquid air warm up slowly. Watch the thermometer and see which gas bubbles off first."): Demo => ({
  goal, start: "Warm it",
  scene: (t) => {
    const temp = () => -200 + t() * 20;
    return (
      <>
        {bench}
        <Piece d={["g", -1.4, 1.2, 0, 2, 2, 1.6, "#DDEFF8"]} /><Live move={(g) => { g.scale.y = Math.max(0.05, 1 - span(temp(), -197, -181)); }}><Piece d={["c", -1.4, 0.65, 0, 1.85, 0.9, 1.5, "#BFD9F2"]} /></Live>
        {gases.map(([n, bp, c], i) => (
          <React.Fragment key={n}>
            {Array.from({ length: 6 }, (_, k) => <Live key={k} move={(g, s) => { const on = temp() >= bp && temp() < bp + 6; const u = (s * 0.6 + k / 6) % 1; g.visible = on; g.position.set(-1.9 + i * 0.5 + jit(k) * 0.3, 0.8 + u * 2.6, 0); }}><Piece d={["s", 0, 0, 0, 0.2, 0.2, 0.2, c]} /></Live>)}
            <group position={[2.2 + i * 1.1, 0.5, 0]}><Piece d={["g", 0, 0.6, 0, 0.8, 1.2, 0.8, "#DDEFF8"]} /><Swell up by={() => span(temp(), bp, bp + 6)}><Piece d={["c", 0, 0.4, 0, 0.7, 0.8, 0.7, c]} /></Swell><Tag text={n} p={[0, -0.15, 0.5]} h={0.22} /></group>
          </React.Fragment>
        ))}
        <group position={[0.5, 0.5, 0.3]}><Piece d={["r", 0, 1.3, 0, 0.36, 2.6, 0.12, "#FFFFFF"]} /><Live move={(g) => { g.scale.y = Math.max(0.02, span(temp(), -200, -180)); }}><Piece d={["b", 0, 1.3, 0.07, 0.1, 2.4, 0.03, "#E2483D"]} /></Live>{[-200, -195, -190, -185, -180].map((v) => <Tag key={v} text={`${v}°`} p={[0.55, 0.1 + ((v + 200) / 20) * 2.4, 0]} h={0.17} />)}</group>
        <Tag text="liquid air" p={[-1.4, 0.05, 1]} h={0.26} /><Tag text="collected" p={[3.3, 0.05, 1]} h={0.22} />
      </>
    );
  },
});

/** Shine a torch beam through each liquid: [name, colour, scatters?, bits settle out?]. */
export const tyndall = (items: [string, string, 0 | 1, (0 | 1)?][], goal = "Shine the torch through each glass in a dark room. In which ones can you see the path of the beam?"): Demo => ({
  goal, start: "Switch on the torch",
  scene: (t) => (
    <>
      {bench}
      <group position={[-4.7, 1.05, 0]}><Piece d={["c", 0, 0, 0, 0.5, 0.9, 0.5, "#38424D", 0, 0, 1.5708]} /><Piece d={["c", 0.5, 0, 0, 0.62, 0.15, 0.62, "#FFE680", 0, 0, 1.5708]} /></group>
      {items.map(([n, c, sc, settles], i) => {
        const x = -2.7 + i * 2.25;
        return (
          <group key={n} position={[x, 0.24, 0]}>
            <Piece d={["g", 0, 0.8, 0, 1.4, 1.6, 1.3, "#DDEFF8"]} /><mesh position={[0, 0.65, 0]} scale={[1.3, 1.3, 1.2]}><cylinderGeometry args={[0.5, 0.5, 1, 26]} /><meshPhysicalMaterial color={c} transparent opacity={0.38} roughness={0.2} depthWrite={false} /></mesh>
            <Live move={(g) => { const mat = (g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial; mat.opacity = t() > 0.1 ? (sc ? 0.85 * (settles ? 1 - span(t(), 0.4, 0.9) * 0.9 : 1) : 0.04) : 0; }}><mesh position={[0, 0.8, 0]} rotation={[0, 0, 1.5708]}><cylinderGeometry args={[0.17, 0.17, 1.28, 16]} /><meshBasicMaterial color="#FFE45C" transparent opacity={0} depthWrite={false} /></mesh></Live>
            {!!settles && Array.from({ length: 10 }, (_, k) => <Live key={k} move={(g) => { const u = span(t(), 0.4, 0.9); g.position.set(jit(k) * 0.9, 0.9 + jit(k + 4) * 0.5 - u * (0.6 + jit(k + 4) * 0.5), jit(k + 7) * 0.8); }}><Piece d={["s", 0, 0, 0, 0.1, 0.08, 0.1, "#7A5230"]} /></Live>)}
            <Tag text={n} p={[0, 0.04, 0.95]} h={0.26} />
          </group>
        );
      })}
      <Live move={(g) => { g.visible = t() > 0.1; }}><mesh position={[0.3, 1.05, -0.6]} rotation={[0, 0, 1.5708]}><cylinderGeometry args={[0.04, 0.04, 9.6, 8]} /><meshBasicMaterial color="#FFF3B0" transparent opacity={0.25} /></mesh></Live>
    </>
  ),
});

/** Heat each solid under an upside-down funnel: [name, colour, turns straight to vapour?]. */
export const sublime = (items: [string, string, 0 | 1][], goal = "Heat each powder in a dish under a funnel. Watch for vapour, and look at the inside of the funnel afterwards."): Demo => ({
  goal, start: "Heat them",
  scene: (t) => (
    <>
      {bench}
      {items.map(([n, c, up], i) => (
        <group key={n} position={[at(items.length, i), 0.24, 0]}>
          <Flame p={[0, 0, 0]} s={0.9} />
          <Piece d={["c", 0, 0.75, 0, 1.4, 0.12, 1.1, "#F4F7FA"]} />
          <Live move={(g) => { g.scale.y = up ? Math.max(0.02, 1 - span(t(), 0.2, 0.85)) : 1; }}><Piece d={["s", 0, 0.82, 0, 1, 0.3, 0.8, c]} /></Live>
          <mesh position={[0, 1.6, 0]}><coneGeometry args={[0.8, 1.3, 26, 1, true]} /><meshPhysicalMaterial color="#A9CFE4" transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} /></mesh>
          {!!up && Array.from({ length: 6 }, (_, k) => <Live key={k} move={(g, s) => { const u = (s * 0.5 + k / 6) % 1; g.visible = t() > 0.2 && t() < 0.85; g.position.set(jit(k) * 0.4 * (1 - u), 0.95 + u * 1, 0.1); }}><mesh><sphereGeometry args={[0.12, 10, 8]} /><meshBasicMaterial color={c === "#FFFFFF" ? "#E8E8F0" : c} transparent opacity={0.5} /></mesh></Live>)}
          {!!up && Array.from({ length: 8 }, (_, k) => <Swell key={k} p={[Math.cos(k * 0.8) * (0.25 + (k % 3) * 0.12), 1.55 + (k % 3) * 0.22, 0.3]} by={() => span(t(), 0.4 + k * 0.04, 0.9)}><Piece d={["b", 0, 0, 0, 0.12, 0.12, 0.06, c === "#FFFFFF" ? "#F4F4F8" : c]} /></Swell>)}
          <Tag text={n} p={[0, 0.04, 0.95]} h={0.26} />
        </group>
      ))}
    </>
  ),
});

/** Hammer a bead of each metal: [name, colour, how far it spreads 0…1 (0 shatters)]. */
export const hammer = (items: [string, string, number][], goal = "Hammer a bead of each material the same number of times. Which spreads into the thinnest, widest sheet?"): Demo => ({
  goal, start: "Hammer",
  scene: (t) => (
    <>
      {bench}
      {items.map(([n, c, spread], i) => (
        <group key={n} position={[at(items.length, i), 0.24, 0]}>
          <Piece d={["b", 0, 0.2, 0, 1.6, 0.4, 1.2, "#5B6B7A"]} />
          <Live move={(g) => { const u = t(), k = Math.max(0.12, 1 - u * (spread ? 0.88 : 0.3)); g.scale.set(1 + u * spread * 2.6, k, 1 + u * spread * 1.6); g.position.y = 0.4 + 0.15 * k; g.visible = spread > 0 || u < 0.5; }}><mesh scale={[0.42, 0.3, 0.42]} castShadow><sphereGeometry args={[0.5, 24, 16]} /><meshStandardMaterial color={c} metalness={0.6} roughness={0.25} /></mesh></Live>
          {spread === 0 && Array.from({ length: 6 }, (_, k) => <Live key={k} move={(g) => { const u = span(t(), 0.5, 0.7); g.visible = t() >= 0.5; g.position.set(jit(k) * 1.2 * u, 0.48, jit(k + 3) * 0.8 * u); }}><Piece d={["b", 0, 0, 0, 0.12, 0.08, 0.1, c, k, k, 0]} /></Live>)}
          <Live move={(g, s) => { const hit = t() > 0 && t() < 1 ? Math.abs(Math.sin(s * 6)) : 1; g.position.set(0, 0.75 + hit * 0.9, 0); }}><Piece d={["b", 0, 0.1, 0, 0.6, 0.35, 0.4, "#38424D"]} /><Piece d={["c", 0.6, 0.1, 0, 0.1, 1, 0.1, "#8A6243", 0, 0, 1.5708]} /></Live>
          <Tag text={n} p={[0, 0.04, 0.95]} h={0.26} />
        </group>
      ))}
    </>
  ),
});

/** Look for cells through the microscope, starting at low or high power. */
export const scope = (): Demo => ({
  goal: "Find the cells on the slide. Start once with the low-power lens and once with the high-power lens. Which way finds them sooner?", start: "Turn the focus knob", modes: ["Start with low power", "Start with high power"],
  scene: (t, m) => {
    const zoom = m ? 3.2 : 1, sharp = () => (m ? span(t(), 0.55, 1) : span(t(), 0.1, 0.5));
    const hunt = () => (m ? (1 - span(t(), 0.2, 0.85)) * 2.4 : 0);
    return (
      <>
        <group position={[-3.2, 0, 0]}><Piece d={["r", 0, 0.2, 0, 1.6, 0.25, 1.1, "#38424D"]} /><Piece d={["b", -0.3, 1.3, -0.2, 0.25, 2.2, 0.3, "#38424D"]} /><Piece d={["c", 0.2, 2.2, 0, 0.35, 1.1, 0.35, "#5B6B7A", 0, 0, -0.3]} /><Piece d={["b", 0.3, 1.1, 0, 1.2, 0.08, 0.8, "#5B6B7A"]} /><Piece d={["c", 0.35, 1.45, 0, m ? 0.18 : 0.3, m ? 0.7 : 0.4, m ? 0.18 : 0.3, "#E9A84C"]} /><Tag text={m ? "high power" : "low power"} p={[0, -0.1, 0.7]} h={0.24} /></group>
        <group position={[1.6, 1.7, 0]}>
          <mesh position={[0, 0, -0.06]}><circleGeometry args={[1.55, 48]} /><meshBasicMaterial color="#FFF9E8" /></mesh>
          <Piece d={["t", 0, 0, 0, 3.2, 0.14, 1, "#1D2733"]} />
          <Live move={(g, s) => { const b = 1 - sharp(); g.position.set(hunt() + Math.sin(s * 0.5) * 0.02, 0, 0); g.scale.setScalar(zoom); g.children.forEach((c, k) => { c.position.z = b * 0.25 * Math.sin(k); c.visible = Math.hypot(c.position.x * zoom + hunt(), c.position.y * zoom) < 1.55 - 0.3 * zoom; }); }}>
            {Array.from({ length: 9 }, (_, k) => <group key={k} position={[-0.6 + (k % 3) * 0.6, -0.45 + Math.floor(k / 3) * 0.45, 0]}><Piece d={["r", 0, 0, 0, 0.52, 0.4, 0.04, "#C9A8D8"]} /><Piece d={["s", 0.08, 0.02, 0.03, 0.12, 0.12, 0.02, "#6A3F8A"]} /></group>)}
          </Live>
          <Live move={(g) => { const mat = (g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial; mat.opacity = (1 - sharp()) * 0.75; }}><mesh position={[0, 0, 0.2]}><circleGeometry args={[1.55, 48]} /><meshBasicMaterial color="#FFF9E8" transparent opacity={0.75} /></mesh></Live>
          <Tag text="what you see" p={[0, -1.85, 0]} h={0.24} />
        </group>
      </>
    );
  },
});

