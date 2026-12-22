"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Live, Swell, span } from "../world/make";
import { Runner } from "../world/outdoors";
import { Halo, type V3 } from "../world/parts";
import { Plant } from "../world/plants";
import { Piece, Tag, Thing, ring, type Solid } from "../world/things";

/**
 * Small experiments that sit in the middle of a world. `t()` runs 0…1 with the time slider and
 * `m` is the setting the student chose. They show what happens; the student decides what it means.
 */
export interface Demo {
  goal: string;
  start: string;
  modes?: string[];
  scene: (t: () => number, m: number) => React.ReactNode;
}
const at = (n: number, i: number, gap = 9 / n) => (i - (n - 1) / 2) * Math.min(2.6, gap);
const S = Thing;
const jit = (i: number) => Math.sin(i * 12.9898) * 0.5;

/** A solid whose colour runs through `stops` as time passes. */
function Mix({ d, stops, t, opacity = 1 }: { d: Solid; stops: string[]; t: () => number; opacity?: number }) {
  const m = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (!m.current) return;
    const u = Math.min(0.9999, t()) * (stops.length - 1);
    m.current.color.set(stops[Math.floor(u)]).lerp(new THREE.Color(stops[Math.floor(u) + 1] ?? stops[Math.floor(u)]), u % 1);
  });
  return (
    <mesh position={[d[1], d[2], d[3]]} scale={[d[4], d[5], d[6]]} castShadow={opacity === 1}>
      {d[0] === "s" ? <sphereGeometry args={[0.5, 24, 18]} /> : d[0] === "b" ? <boxGeometry /> : <cylinderGeometry args={[0.5, 0.5, 1, 26]} />}
      <meshStandardMaterial ref={m} color={stops[0]} roughness={0.5} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}
const Clear = ({ p, s, c = "#CBE9F7", o = 0.35 }: { p: V3; s: V3; c?: string; o?: number }) => (
  <mesh position={p} scale={s}>
    <boxGeometry />
    <meshPhysicalMaterial color={c} transparent opacity={o} roughness={0.05} depthWrite={false} />
  </mesh>
);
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
const bench = <Piece d={["r", 0, 0.12, 0, 10.6, 0.24, 1.9, "#FFFFFF"]} />;

/* ── materials ── */

export const tank = (items: [string, string, number][], goal = "Drop the things into the water. See which ones stay up and which go down."): Demo => ({
  goal, start: "Drop them in",
  scene: (t) => (
    <>
      <Piece d={["b", 0, 0.1, 0, 9.4, 0.2, 1.6, "#5B6B7A"]} />
      <Clear p={[0, 1.05, 0]} s={[9.2, 1.7, 1.4]} c="#6CC4EA" o={0.45} />
      <Clear p={[0, 1.25, 0]} s={[9.3, 2.1, 1.5]} o={0.14} />
      {items.map(([n, c, d], i) => (
        <React.Fragment key={n}>
          <Live p={[at(items.length, i), 2.9, 0]} move={(g, k) => {
            const u = span(t(), i * 0.08, 0.35 + i * 0.08);
            const v = span(t(), 0.3 + i * 0.08, 0.75 + i * 0.08);
            const rest = d < 1 ? 1.9 + 0.35 * (0.5 - d) + Math.sin(k * 2 + i) * 0.03 : 0.48;
            g.position.y = 2.9 - u * u * 1.1 + (rest - 1.8) * v;
          }}><Piece d={["r", 0, 0, 0, 0.6, 0.6, 0.6, c]} /></Live>
          <Tag text={n} p={[at(items.length, i), 0.1, 0.9]} h={0.28} />
        </React.Fragment>
      ))}
    </>
  ),
});

export const torch = (items: [string, string, number][], goal = "Slide each sheet over its lamp. How much of the lamp can you still see?"): Demo => ({
  goal, start: "Slide the sheets down",
  scene: (t) => items.map(([n, c, o], i) => {
    const x = at(items.length, i);
    return (
      <group key={n} position={[x, 0, 0]}>
        <Piece d={["c", 0, 0.6, -0.5, 0.16, 1.2, 0.16, "#5B6B7A"]} />
        <mesh position={[0, 1.6, -0.5]}><sphereGeometry args={[0.42, 24, 18]} /><meshBasicMaterial color="#FFD23F" /></mesh>
        {[-0.14, 0.14].map((e) => <Piece key={e} d={["s", e, 1.68, -0.1, 0.09, 0.13, 0.05, "#5A3A00"]} />)}
        <Piece d={["b", 0, 1.46, -0.09, 0.26, 0.05, 0.04, "#5A3A00"]} />
        <Live move={(g) => { g.position.y = 2.6 * (1 - span(t(), 0, 0.8)); }}>
          <mesh position={[0, 1.6, 0.25]}><boxGeometry args={[1.5, 1.5, 0.07]} /><meshPhysicalMaterial color={c} transparent opacity={o} roughness={0.2} /></mesh>
          <Piece d={["b", 0, 2.38, 0.25, 1.62, 0.08, 0.12, "#5B6B7A"]} />
        </Live>
        <Tag text={n} p={[0, 0.3, 0.6]} h={0.28} />
      </group>
    );
  }),
});

type Way = "dissolve" | "sink" | "float" | "layer" | "mix";
export const beakers = (items: [string, string, Way][], goal = "Tip each one into its beaker and stir. Watch where the bits go.", start = "Pour and stir"): Demo => ({
  goal, start,
  scene: (t) => (
    <>
      {bench}
      {items.map(([n, c, way], i) => (
        <group key={n} position={[at(items.length, i), 0.24, 0]}>
          {way === "dissolve" || way === "mix" ? <Mix d={["c", 0, 0.75, 0, 1.36, 1.4, 1.36, ""]} stops={["#BFE6F7", "#BFE6F7", way === "mix" ? c : "#D9EDF5"]} t={t} opacity={0.6} /> : <Mix d={["c", 0, 0.7, 0, 1.36, 1.3, 1.36, ""]} stops={["#BFE6F7", "#BFE6F7"]} t={t} opacity={0.55} />}
          <Piece d={["g", 0, 1, 0, 1.5, 2, 1.5, "#DDEFF8"]} />
          {(way === "layer" || way === "mix") && <Live move={(g) => { const u = span(t(), 0.1, 0.5); g.visible = u > 0.01 && (way === "layer" || t() < 0.55); g.scale.y = Math.max(0.01, u); g.position.y = 1.36; }}><Piece d={["c", 0, 0.17, 0, 1.36, 0.34, 1.36, c]} /></Live>}
          {way !== "layer" && way !== "mix" && Array.from({ length: 16 }, (_, k) => (
            <Live key={k} move={(g, s) => {
              const u = span(t(), 0.02 * k * 0.5, 0.3 + 0.01 * k), stir = span(t(), 0.3, 0.45) * (1 - span(t(), 0.65, 0.9));
              const a = k * 2.4 + stir * s * 4, r = 0.12 + ((k * 7) % 10) * 0.045;
              const rest = way === "float" ? 1.42 : 0.1 + (k % 3) * 0.05;
              g.position.set(Math.cos(a) * r, 2.5 - u * (2.5 - rest) + stir * (0.3 + (k % 5) * 0.16) * (way === "float" ? -0.5 : 1), Math.sin(a) * r);
              g.scale.setScalar(way === "dissolve" ? Math.max(0.001, 1 - span(t(), 0.4, 0.8)) : 1);
            }}><Piece d={["r", 0, 0, 0, 0.13, 0.11, 0.13, c]} /></Live>
          ))}
          <Live p={[0.3, 1.5, 0]} move={(g, s) => { const w = t() > 0.3 && t() < 0.7 ? 1 : 0; g.position.set(0.3 + Math.cos(s * 6) * 0.2 * w, 1.5, Math.sin(s * 6) * 0.2 * w); }}><Piece d={["c", 0, 0, 0, 0.06, 1.9, 0.06, "#8FA3B5", 0, 0, -0.18]} /></Live>
          <Tag text={n} p={[0, 0, 0.98]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

export const hotrod = (items: [string, string, number][], goal = "Heat the bottom of each rod. The wax beads drop off when the heat reaches them."): Demo => ({
  goal, start: "Light the flames",
  scene: (t) => (
    <>
      {bench}
      {items.map(([n, c, k], i) => (
        <group key={n} position={[at(items.length, i), 0.24, 0]}>
          <Piece d={["r", 0, 1.6, 0, 0.3, 2.3, 0.3, c]} />
          <Swell up p={[0, 0.45, 0]} by={() => t() * k}><Piece d={["r", 0, 1.1, 0.02, 0.33, 2.2, 0.3, "#F0532D"]} /></Swell>
          {t && [0, 1, 2, 3, 4].map((b) => <Live key={b} p={[0.26, 0.8 + b * 0.42, 0]} move={(g) => { const f = span(t() * k, (b + 1) / 6, (b + 1) / 6 + 0.1); g.position.set(0.26 + f * 0.25, (0.8 + b * 0.42) * (1 - f) + 0.1 * f, 0.15); }}><Piece d={["s", 0, 0, 0, 0.24, 0.24, 0.24, "#7D4FC4"]} /></Live>)}
          <Flame p={[0, 0, 0]} />
          <Tag text={n} p={[0, 0, 1]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

/** Bend each strip, then rain on it: [name, colour, bends?, waterproof?]. */
export const strips = (items: [string, string, 0 | 1, 0 | 1][], goal = "First each strip is bent. Then water drips on it. Which ones break, and which let water through?"): Demo => ({
  goal, start: "Bend, then drip water",
  scene: (t) => (
    <>
      {bench}
      {items.map(([n, c, soft, dry], i) => (
        <group key={n} position={[at(items.length, i), 0.24, 0]}>
          {[-0.75, 0.75].map((x) => <Piece key={x} d={["b", x, 0.55, 0, 0.12, 1.1, 0.7, "#8FA3B5"]} />)}
          {[-1, 1].map((s) => (
            <Live key={s} p={[s * 0.75, 1.15, 0]} move={(g) => { const u = span(t(), 0.05, 0.35) * (soft ? 1 - span(t(), 0.42, 0.5) : 1); g.rotation.z = s * u * (soft ? 0.42 : t() > 0.2 ? 0.75 : 0.06); }}>
              <Piece d={["r", -s * 0.375, 0, 0, 0.77, 0.1, 0.8, c]} />
            </Live>
          ))}
          <Live move={(g) => { const u = span(t(), 0, 0.3) * (1 - span(t(), 0.42, 0.5)); g.position.y = 2.3 - u * 1.2; }}><Piece d={["c", 0, 0.45, 0, 0.3, 0.7, 0.3, "#5B6B7A"]} /></Live>
          {[0, 1, 2].map((k) => <Live key={k} move={(g) => { const u = t() < 0.52 ? 0 : ((t() - 0.52) * 5 + k * 0.33) % 1; const y = 2.6 - u * 2.5; g.visible = t() > 0.52; const slide = dry && soft && y < 1.3 ? (1.3 - y) * 0.9 : 0; g.position.set(jit(k) * 0.3 + slide, slide ? Math.max(0.1, 1.3 - slide * 0.25) : y, 0.3); }}><Piece d={["s", 0, 0, 0, 0.14, 0.2, 0.14, "#2E9BD6"]} /></Live>)}
          <Tag text={n} p={[0, 0, 0.98]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

/* ── separating ── */

/** Pour a mix through filter paper: [name, colour, bit size, passes?]. */
export const funnel = (items: [string, string, number, 0 | 1][], goal = "Pour the mixture through the filter. See what the paper holds back and what gets through."): Demo => ({
  goal, start: "Pour it through",
  scene: (t) => (
    <>
      {bench}
      <group position={[0, 0.24, 0]}>
        <Piece d={["b", 1.6, 1.3, -0.3, 0.12, 2.6, 0.12, "#5B6B7A"]} />
        <Piece d={["b", 0.9, 1.75, -0.3, 1.5, 0.1, 0.1, "#5B6B7A"]} />
        <mesh position={[0, 1.95, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.95, 1.1, 30, 1, true]} /><meshStandardMaterial color="#FFFDF5" side={THREE.DoubleSide} transparent opacity={0.55} depthWrite={false} /></mesh>
        <Piece d={["g", 0, 0.55, 0, 1.4, 1.1, 1.4, "#DDEFF8"]} />
        <Swell up p={[0, 0.03, 0]} by={() => span(t(), 0.25, 0.95)}><Mix d={["c", 0, 0.35, 0, 1.3, 0.7, 1.3, ""]} stops={["#A9DDF3", "#A9DDF3"]} t={t} opacity={0.6} /></Swell>
        <Live move={(g, s) => { g.visible = t() > 0.2 && t() < 0.96; g.position.y = 1.35 - ((s * 1.6) % 1) * 0.8; }}><Piece d={["s", 0, 0, 0, 0.1, 0.16, 0.1, "#3FA9DC"]} /></Live>
        {items.flatMap(([n, c, size, through], i) => Array.from({ length: 9 }, (_, k) => (
          <Live key={`${n}${k}`} move={(g) => {
            const u = span(t(), 0.03 * k, 0.25 + 0.03 * k), v = through ? span(t(), 0.35 + 0.04 * k, 0.55 + 0.04 * k) : 0, a = k * 2.4 + i;
            const r = 0.1 + ((k * 3 + i) % 5) * 0.09;
            g.position.set(Math.cos(a) * r * (v > 0 && v < 1 ? 0.2 : 1), 3.1 - u * (1.5 - r * 0.7) - v * (1.35 + r * 0.4 - (k % 4) * 0.12), Math.sin(a) * r * (v > 0 && v < 1 ? 0.2 : 1));
          }}><Piece d={["s", 0, 0, 0, size, size, size, c]} /></Live>
        )))}
        <Tag text="filter paper" p={[-2, 2.1, 0]} h={0.27} />
        <Tag text="beaker below" p={[-2, 0.7, 0]} h={0.27} />
        {items.map(([n, c], i) => <group key={n} position={[2.9, 2.2 - i * 0.55, 0]}><Piece d={["s", -0.05, 0, 0, 0.26, 0.26, 0.26, c]} /><Tag text={n} p={[0.95, 0, 0]} h={0.27} /></group>)}
      </group>
    </>
  ),
});

/** Heat a dish of liquid until it is dry: [name, liquid, what stays, burns?]. */
export const boil = (items: [string, string, string, 0 | 1][], goal = "Heat the dish and watch the water leave. Look at what is left behind."): Demo => ({
  goal, start: "Heat it",
  scene: (t) => (
    <>
      {bench}
      {items.map(([n, c, left, burn], i) => (
        <group key={n} position={[at(items.length, i, 3.4), 0.24, 0]}>
          {[-0.7, 0.7].map((x) => <Piece key={x} d={["b", x, 0.4, 0, 0.08, 0.8, 0.5, "#5B6B7A"]} />)}
          <Piece d={["c", 0, 0.83, 0, 1.9, 0.07, 1.4, "#8FA3B5"]} />
          <Flame p={[0, 0.02, 0]} s={1.1} />
          <Piece d={["g", 0, 1.35, 0, 1.6, 1, 1.4, "#DDEFF8"]} />
          <Live p={[0, 0.88, 0]} move={(g) => g.scale.set(1, Math.max(0.001, 1 - span(t(), 0.1, 0.75)), 1)}><Mix d={["c", 0, 0.38, 0, 1.5, 0.76, 1.3, ""]} stops={[c, c]} t={t} opacity={0.6} /></Live>
          {Array.from({ length: 8 }, (_, k) => <Live key={k} move={(g, s) => { const u = (s * 0.4 + k / 8) % 1; g.visible = t() > 0.1 && t() < 0.8; g.position.set(jit(k) * 0.9, 1.7 + u * 1.4, 0); g.scale.setScalar(0.3 + u); }}><mesh><sphereGeometry args={[0.13, 10, 8]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} /></mesh></Live>)}
          {Array.from({ length: 13 }, (_, k) => <Swell key={k} p={[Math.cos(k * 2.4) * Math.sqrt(k / 13) * 0.62, 0.95, Math.sin(k * 2.4) * Math.sqrt(k / 13) * 0.5]} by={() => span(t(), 0.35 + (k % 5) * 0.06, 0.8)}><Mix d={["b", 0, 0.05, 0, 0.18, 0.17, 0.18, ""]} stops={burn ? ["#FFFFFF", "#FFFFFF", left, "#2B1A10"] : [left, left]} t={t} /></Swell>)}
          <Tag text={n} p={[0, 0, 0.98]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

/* ── magnets ── */

export const lift = (items: [string, string, 0 | 1][], wall?: string, goal = "Lower the magnet over each thing. Which ones jump up?"): Demo => ({
  goal, start: "Lower the magnet",
  scene: (t) => (
    <>
      {bench}
      {wall && <Clear p={[0, 1.55, 0]} s={[9.4, 0.12, 1.4]} c="#F29BB7" o={0.75} />}
      {wall && <Tag text={wall} p={[-3.9, 1.85, 0.6]} h={0.27} />}
      <Live move={(g) => { g.position.y = 3.3 - span(t(), 0, 0.6) * 1.35; }}>
        <Piece d={["b", -2.3, 0, 0, 4.6, 0.36, 0.6, "#D92D20"]} /><Piece d={["b", 2.3, 0, 0, 4.6, 0.36, 0.6, "#2E6BD6"]} />
      </Live>
      {items.map(([n, c, m], i) => (
        <group key={n} position={[at(items.length, i), 0.24, 0]}>
          <Live move={(g) => { g.position.y = m ? span(t(), 0.5, 0.62) * (wall ? 0.88 : 1.12) : 0; }}><Piece d={["r", 0, 0.2, 0, 0.7, 0.34, 0.5, c]} /></Live>
          <Tag text={n} p={[0, 0, 0.98]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

function Needle({ x, turn, tag }: { x: number; turn: () => number; tag: string }) {
  return (
    <group position={[x, 0.9, 0.3]} rotation={[-0.75, 0, 0]}>
      <Piece d={["c", 0, 0, 0, 1.7, 0.16, 1.7, "#D9A441"]} /><Piece d={["c", 0, 0.08, 0, 1.45, 0.06, 1.45, "#FFFFFF"]} />
      <Live p={[0, 0.17, 0]} move={(g, _, dt) => { g.rotation.y += (turn() - g.rotation.y) * Math.min(1, dt * 4); }}>
        <Piece d={["k", 0, 0, -0.33, 0.2, 0.62, 0.08, "#D92D20", -1.5708]} /><Piece d={["k", 0, 0, 0.33, 0.2, 0.62, 0.08, "#2E6BD6", 1.5708]} />
      </Live>
      <Tag text={tag} p={[0, 0.06, 1.12]} h={0.27} />
    </group>
  );
}
export const cable = (far = true): Demo => ({
  goal: "Switch the current on and off, and slide the compass nearer. When does the needle turn away?", start: "Bring the compass nearer", modes: ["Current off", "Current on"],
  scene: (t, m) => (
    <>
      {bench}
      {[-4.4, 4.4].map((x) => <Piece key={x} d={["b", x, 1.7, -0.7, 0.16, 3.2, 0.16, "#8A6243"]} />)}
      <Piece d={["c", 0, 2.75, -0.7, 0.13, 8.8, 0.13, m ? "#E4572E" : "#7B8794", 0, 0, 1.5708]} />
      {!!m && [0, 1, 2, 3, 4, 5].map((i) => <Live key={i} move={(g, s) => { g.position.set(-4.2 + ((s * 1.2 + i * 1.4) % 8.4), 2.75, -0.6); }}><Piece d={["s", 0, 0, 0, 0.2, 0.2, 0.2, "#FFD23F"]} /></Live>)}
      <Live move={(g) => { g.position.y = t() * 0.75; }}><Needle x={far ? -1.6 : 0} tag="compass" turn={() => (m ? t() * 1.2 + Math.sin(performance.now() / 160) * 0.12 : 0.05)} /></Live>
      {far && <group position={[2.2, 0.24, 0.3]}><Piece d={["c", 0, 0.2, 0, 0.18, 1.8, 0.18, "#B9824E", 0, 0, 1.4]} /><Tag text="wooden stick" p={[0, -0.05, 0.7]} h={0.27} /></group>}
    </>
  ),
});

export const rub = (modes = ["Stroke it one way", "Do not stroke it", "Stroke it, then drop it"]): Demo => ({
  goal: "Look inside the nail while the magnet strokes it. Then see how many pins it can hold.", start: "Go", modes,
  scene: (t, m) => {
    const order = () => (m === 1 ? 0 : span(t(), 0.05, 0.6) * (m === 2 ? 1 - span(t(), 0.72, 0.76) : 1));
    return (
      <>
        {bench}
        <Live move={(g) => { const f = m === 2 ? span(t(), 0.62, 0.72) : 0; g.position.y = 1.95 - f * 1.35; }}>
          <Clear p={[0, 0, 0]} s={[5, 0.62, 0.5]} c="#AEB9C4" o={0.55} /><Piece d={["b", -2.6, 0, 0, 0.16, 1, 0.8, "#8794A1"]} /><Piece d={["k", 2.75, 0, 0, 0.6, 0.5, 0.5, "#8794A1", 0, 0, -1.5708]} />
          {Array.from({ length: 20 }, (_, i) => <Live key={i} p={[-2.2 + (i % 10) * 0.49, i > 9 ? -0.14 : 0.14, 0.28]} move={(g) => { g.rotation.z = (1 - order()) * jit(i + 1) * 6; }}><Piece d={["b", -0.09, 0, 0, 0.18, 0.09, 0.04, "#D92D20"]} /><Piece d={["b", 0.09, 0, 0, 0.18, 0.09, 0.04, "#2E6BD6"]} /></Live>)}
        </Live>
        {m !== 1 && <Live move={(g) => { const u = (span(t(), 0, 0.6) * 6) % 1; g.visible = t() < 0.6; g.position.set(-2.2 + u * 4.6, 2.75, 0.1); }}><Piece d={["b", 0, 0.45, 0, 0.45, 0.6, 0.4, "#2E6BD6"]} /><Piece d={["b", 0, -0.1, 0, 0.45, 0.55, 0.4, "#D92D20"]} /></Live>}
        {Array.from({ length: 8 }, (_, i) => <Live key={i} move={(g) => { const up = m === 2 ? 0 : span(t(), 0.7 + i * 0.03, 0.78 + i * 0.03) * order(); g.position.set(1.7 + (i % 4) * 0.28, 0.3 + up * (1.05 - (i > 3 ? 0.4 : 0)), 0.4); g.rotation.z = up * 1.5; }}><Piece d={["c", 0, 0, 0, 0.05, 0.42, 0.05, "#5B6B7A", 0, 0, 1.5708]} /></Live>)}
        <Tag text="pins" p={[2.1, 0.2, 1]} h={0.27} /><Tag text="iron nail" p={[-2.4, 1.2, 0.9]} h={0.27} />
      </>
    );
  },
});

const Bar = ({ flip = false, len = 2.2 }: { flip?: boolean; len?: number }) => (
  <>{[-1, 1].map((s) => <group key={s}><Piece d={["b", (s * len) / 4, 0, 0, len / 2, 0.46, 0.4, s < 0 === !flip ? "#D92D20" : "#2E6BD6"]} /><Tag text={s < 0 === !flip ? "N" : "S"} p={[(s * len) / 2.8, 0, 0.21]} h={0.3} bg="#FFFFFF" /></group>)}</>
);
export const swing = (): Demo => ({
  goal: "Bring the big magnet close to the hanging one. Change which end faces it and watch how it swings.", start: "Bring it closer", modes: ["N end first", "S end first"],
  scene: (t, m) => (
    <>
      {[-3.6, 0.6].map((x) => <Piece key={x} d={["b", x, 1.6, -0.6, 0.14, 3.2, 0.14, "#8A6243"]} />)}<Piece d={["b", -1.5, 3.2, -0.6, 4.4, 0.14, 0.5, "#8A6243"]} />
      <Piece d={["c", -1.5, 2.5, 0, 0.03, 1.4, 0.03, "#5B4636"]} />
      <Live p={[-1.5, 1.6, 0]} move={(g, s, dt) => { const goal = t() > 0.4 && m === 1 ? Math.PI : 0; g.rotation.y += (goal + Math.sin(s * 2) * 0.12 * (1 - t()) - g.rotation.y) * Math.min(1, dt * 2.2); g.position.x = -1.5 + (t() > 0.4 && Math.abs(goal - g.rotation.y) < 0.4 ? 0.3 : 0) * span(t(), 0.4, 0.9); }}><Bar /></Live>
      <Live move={(g) => { g.position.set(4.6 - t() * 2.7, 1.6, 0); }}><Bar flip={m === 1} len={2.6} /></Live>
      <Tag text="hanging magnet" p={[-1.5, 0.6, 0.6]} h={0.27} /><Tag text="strong magnet" p={[3, 0.6, 0.6]} h={0.27} />
    </>
  ),
});
export const snap = (): Demo => ({
  goal: "Break the magnet in two, then push the pieces back together. Turn one piece round and try again.", start: "Push them together", modes: ["Turn one piece", "Keep it as it was"],
  scene: (t, m) => (
    <>
      {bench}
      <Live move={(g) => { const u = t(); g.position.set(-2.6 + u * (m ? 1.45 : 0.75), 0.6, 0.2); }}><Bar flip={false} /></Live>
      <Live move={(g, s) => { const u = t(); g.position.set(2.6 - u * (m ? 1.45 : 0.75) + (m ? 0 : Math.sin(s * 9) * 0.05 * u), 0.6, 0.2); }}><Bar flip={!m} /></Live>
      <Tag text="piece 1" p={[-2.4, 1.2, 0.3]} h={0.27} /><Tag text="piece 2" p={[2.4, 1.2, 0.3]} h={0.27} />
    </>
  ),
});

export const filings = (globe = false): Demo => ({
  goal: globe ? "Scatter tiny compasses around the Earth and let them settle. Is there a pattern?" : "Scatter iron filings on paper over the magnet and tap the paper. What shape do they make?", start: globe ? "Let them settle" : "Tap the paper",
  scene: (t) => (
    <group position={[0, 1.55, 0]} rotation={[-0.35, 0, 0]}>
      <Piece d={["b", 0, 0, -0.35, 8.4, 3.4, 0.06, globe ? "#DDEBFB" : "#FFFFFF"]} />
      {globe ? <><Piece d={["s", 0, 0, -0.1, 1.5, 1.5, 0.9, "#3E8FD0"]} />{[[-0.25, 0.25, 0.6], [0.3, -0.2, 0.5], [0.1, 0.5, 0.35]].map(([x, y, s]) => <Piece key={x} d={["s", x, y, 0.2, s, s * 0.7, 0.3, "#5DAE5B"]} />)}</> : <group scale={[0.95, 0.95, 0.4]}><Bar /></group>}
      {Array.from({ length: 105 }, (_, i) => {
        const x = -3.8 + (i % 15) * 0.543, y = -1.45 + Math.floor(i / 15) * 0.483;
        if (globe ? x * x + y * y < 0.75 : Math.abs(x) < 1.25 && Math.abs(y) < 0.35) return null;
        const v = (px: number, py: number, q: number) => { const dx = x - px, dy = y - py, r = Math.pow(dx * dx + dy * dy, 1.5) + 0.05; return [(q * dx) / r, (q * dy) / r]; };
        const [a, b] = globe ? [v(0, 0.45, 1), v(0, -0.45, -1)] : [v(-1, 0, 1), v(1, 0, -1)];
        const goal = Math.atan2(a[1] + b[1], a[0] + b[0]);
        return <Live key={i} p={[x, y, -0.25]} move={(g, s) => { const u = span(t(), 0.05, 0.85); g.rotation.z = goal + (1 - u) * jit(i) * 5 + Math.sin(s * 40 + i) * 0.03 * (u > 0 && u < 1 ? 1 : 0); }}><Piece d={["b", 0, 0, 0, 0.32, 0.055, 0.04, "#38424D"]} />{globe && <Piece d={["b", 0.1, 0, 0.01, 0.12, 0.07, 0.04, "#D92D20"]} />}</Live>;
      })}
    </group>
  ),
});

export const lamps = (items: [string, string, 0 | 1][], goal = "Put each piece into its circuit and close the switch. Which lamps light up?"): Demo => ({
  goal, start: "Close the switches",
  scene: (t) => (
    <>
      {bench}
      {items.map(([n, c, on], i) => (
        <group key={n} position={[at(items.length, i), 0.24, 0]}>
          <Piece d={["b", 0, 1.25, -0.4, 1.7, 2.1, 0.08, "#FFFFFF"]} />
          {([[-0.7, 1.2, 0.05, 1.5], [0.7, 1.2, 0.05, 1.5]] as const).map(([x, y, w, h]) => <Piece key={x} d={["b", x, y, -0.33, w, h, 0.05, "#C46A2D"]} />)}
          <Piece d={["b", 0, 1.95, -0.33, 1.4, 0.05, 0.05, "#C46A2D"]} />
          <Piece d={["r", 0, 0.45, -0.2, 1.1, 0.3, 0.3, c]} /><Piece d={["b", 0, 0.45, -0.33, 1.4, 0.05, 0.05, "#C46A2D"]} />
          <Live p={[-0.7, 1.2, -0.28]} move={(g) => { g.rotation.z = 0.7 * (1 - span(t(), 0, 0.5)); }}><Piece d={["b", 0, 0.2, 0, 0.1, 0.45, 0.08, "#38424D"]} /></Live>
          <Piece d={["c", 0, 1.78, -0.2, 0.2, 0.2, 0.2, "#8794A1"]} /><Piece d={["s", 0, 2.05, -0.2, 0.48, 0.5, 0.48, "#FFF6D0"]} />
          <Live move={(g) => { g.visible = !!on && t() > 0.55; }}><Piece d={["s", 0, 2.05, -0.18, 0.5, 0.52, 0.5, "#FFC61A"]} /><Halo position={[0, 2.05, 0.15]} size={1.7} color="#FFC83D" /></Live>
          <Tag text={n} p={[0, 0, 0.98]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

export const rust = (): Demo => ({
  goal: "Leave three iron nails for some weeks: one dry, one in water, one painted. Look at them again.", start: "Let the weeks pass",
  scene: (t) => (
    <>
      {bench}
      {["dry air", "water", "painted, in water"].map((n, i) => (
        <group key={n} position={[at(3, i, 3), 0.24, 0]}>
          <Piece d={["g", 0, 1.1, 0, 1.5, 2.2, 1.3, "#DDEFF8"]} />{i > 0 && <Mix d={["c", 0, 0.75, 0, 1.4, 1.4, 1.2, ""]} stops={["#A9DDF3", "#A9DDF3"]} t={t} opacity={0.45} />}
          <group rotation={[0, 0, 0.18]}><Mix d={["c", 0, 1.05, 0, 0.24, 1.8, 0.24, ""]} stops={i === 1 ? ["#B4BFC9", "#B4683A", "#8A3F1B"] : i === 2 ? ["#2E86AB", "#2E86AB"] : ["#B4BFC9", "#AEB7BF"]} t={t} /><Piece d={["c", 0, 1.98, 0, 0.6, 0.1, 0.6, i === 2 ? "#2E86AB" : "#B4BFC9"]} />
            {i === 1 && Array.from({ length: 12 }, (_, k) => <Swell key={k} p={[jit(k) * 0.24, 0.3 + k * 0.13, 0.12]} by={() => span(t(), 0.2 + k * 0.05, 0.9)}><Piece d={["s", 0, 0, 0, 0.2, 0.16, 0.12, "#A6491C"]} /></Swell>)}</group>
          <Tag text={n} p={[0, 0, 0.98]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

/* ── food ── */

/** Eat a plate and see which jobs it does: [plate, energy, body building, protection]. */
export const plate = (foods: [string, number, number, number][], goal = "Choose a plate and eat it for a month. Which jobs in the body get done, and which get left out?"): Demo => ({
  goal, start: "Eat this for a month", modes: foods.map((f) => f[0]),
  scene: (t, m) => (
    <>
      <group position={[-3.2, 0, 0]}><Piece d={["c", 0, 0.5, 0, 0.3, 1, 0.3, "#8FA3B5"]} /><Piece d={["c", 0, 1.05, 0, 2.6, 0.14, 1.8, "#FFFFFF"]} /><Piece d={["c", 0, 1.13, 0, 2, 0.04, 1.35, "#E8F1F6"]} />
        {[["#F4C95D", 1], ["#A9713F", 2], ["#5BAE5A", 3]].map(([c, k], j) => Array.from({ length: Math.round((foods[m][k as number] as number) * 7) }, (_, i) => <Live key={`${m}${j}${i}`} p={[-0.6 + j * 0.6 + jit(i) * 0.45, 1.25 + (i % 3) * 0.12, jit(i + 5) * 0.7]} move={(g) => g.scale.setScalar(Math.max(0.001, 1 - span(t(), i * 0.05, 0.35 + i * 0.06)))}><Piece d={["s", 0, 0, 0, 0.34, 0.26, 0.34, c as string]} /></Live>))}
      </group>
      <group position={[-0.4, 0, 0]}><Piece d={["s", 0, 2.6, 0, 0.85, 0.9, 0.8, "#D9A06B"]} />{[-0.16, 0.16].map((e) => <Piece key={e} d={["s", e, 2.65, 0.38, 0.1, 0.14, 0.06, "#2A1B12"]} />)}<Piece d={["d", 0, 2.7, -0.03, 0.92, 0.85, 0.85, "#3A2416"]} /><Piece d={["r", 0, 1.5, 0, 1.05, 1.35, 0.6, "#4B8BD4"]} />{[-0.7, 0.7].map((x) => <Piece key={x} d={["h", x, 1.55, 0, 0.26, 1.2, 0.26, "#D9A06B", 0, 0, x * 0.35]} />)}{[-0.27, 0.27].map((x) => <Piece key={x} d={["h", x, 0.45, 0, 0.32, 1, 0.32, "#34495E"]} />)}</group>
      {[["Energy", "#F4C95D", 1], ["Growth and repair", "#A9713F", 2], ["Staying well", "#5BAE5A", 3]].map(([n, c, k], j) => (
        <group key={n as string} position={[2 + j * 1.35, 0.45, 0]}>
          <Clear p={[0, 1.1, 0]} s={[0.75, 2.2, 0.6]} o={0.3} />
          <Swell key={`${m}`} up by={() => t() * (foods[m][k as number] as number)}><Piece d={["b", 0, 1.1, 0, 0.66, 2.2, 0.5, c as string]} /></Swell>
        </group>
      ))}
      {["Energy", "Growth", "Staying well"].map((n, j) => <Tag key={n} text={n} p={[2 + j * 1.35, 0.25, 0.5]} h={0.24} />)}
    </>
  ),
});

/** Test tubes that change colour: [name, colours it runs through]. */
export const tubes = (items: [string, string[]][], goal: string, start = "Add the drops", heat = false): Demo => ({
  goal, start,
  scene: (t) => (
    <>
      {bench}<Piece d={["r", 0, 1.35, -0.1, items.length * 1.9 + 0.8, 0.16, 0.9, "#D9A760"]} />
      {items.map(([n, stops], i) => (
        <group key={n} position={[at(items.length, i, 1.9), 0.24, 0]}>
          <Piece d={["g", 0, 1.35, 0, 0.8, 2.1, 0.8, "#DDEFF8"]} /><Mix d={["c", 0, 0.95, 0, 0.72, 1.3, 0.72, ""]} stops={stops} t={() => span(t(), 0.25, 1)} opacity={0.92} />
          {heat ? <Flame p={[0, -0.02, 0.2]} s={0.6} /> : <Live move={(g, s) => { g.visible = t() > 0.02 && t() < 0.6; g.position.y = 2.9 - ((s * 1.2) % 1) * 1.3; }}><Piece d={["s", 0, 0, 0, 0.13, 0.2, 0.13, stops[stops.length - 1]]} /></Live>}
          <Tag text={n} p={[0, 0, 0.98]} h={0.27} />
        </group>
      ))}
    </>
  ),
});

/* ── living things ── */

/** Pots behind glass: [label, plant, days late, roots turn?, starting piece]. */
export const pots = (items: [string, string, number, Solid[]][], goal: string): Demo => ({
  goal, start: "Let the weeks pass",
  scene: (t) => items.map(([n, plant, late, piece], i) => {
    const u = () => (late < 1 ? span(t(), late, Math.min(1, late + 0.6)) : 0);
    return (
      <group key={n} position={[at(items.length, i, 2.7), 0, 0]}>
        <Clear p={[0, 0.65, 0]} s={[1.9, 1.3, 1.1]} c="#8A5A34" o={0.62} /><Piece d={["b", 0, 0.02, 0, 2, 0.06, 1.2, "#CF6B40"]} /><Piece d={["b", 0, 0.65, -0.55, 1.9, 1.3, 0.05, "#6B4427"]} />
        <S solids={piece} p={[0, 0.95, 0.35]} />
        {[-0.7, -0.35, 0, 0.35, 0.7].map((a, k) => <Swell key={a} up p={[Math.sin(a) * 0.05, 0.92, 0.4]} by={() => span(u(), k * 0.05, 0.6)}><Piece d={["c", Math.sin(a) * 0.35, -0.35, 0, 0.045, 0.75, 0.045, "#F6E7C8", 0, 0, a]} /></Swell>)}
        <Plant name={plant} p={[0, 1.28, 0]} grow={() => Math.max(0.01, u())} scale={1.15} />
        <Tag text={n} p={[0, 0.2, 0.72]} h={0.27} />
      </group>
    );
  }),
});

export const puffs = (items: [string, number, number][]): Demo => ({
  goal: "Turn the wind on. How far do the light ones and the heavy ones go?", start: "Blow the wind",
  scene: (t) => (
    <>
      <Piece d={["c", -4.7, 0.9, 0, 0.12, 1.8, 0.12, "#5B6B7A"]} /><Live p={[-4.6, 1.9, 0]} move={(g, s) => { g.rotation.x = s * (t() > 0 ? 9 : 0); }}>{[0, 1, 2].map((k) => <Piece key={k} d={["b", 0, Math.cos(k * 2.1) * 0.4, Math.sin(k * 2.1) * 0.4, 0.05, 0.75, 0.3, "#2E86AB", -k * 2.1]} />)}</Live>
      {items.map(([n, size, reach], i) => <group key={n} position={[-3.4, 0, i ? 0.9 : -0.6]}>
        <Piece d={["c", 0, 0.6, 0, 0.1, 1.2, 0.1, "#5B8F3A"]} /><Piece d={["s", 0, 1.3, 0, 0.55, 0.5, 0.5, i ? "#8A5A34" : "#3F4A3A"]} />
        {Array.from({ length: 16 }, (_, k) => <Live key={k} move={(g, s) => { const u = span(t(), k * 0.012, 0.6 + k * 0.02), far = reach * (0.45 + ((k * 7) % 10) / 16); g.position.set(u * far, 1.3 + Math.sin(u * 3.14) * reach * 0.13 * (1 + jit(k)) - u * 1.25 + (reach > 4 ? Math.sin(s * 2 + k) * 0.1 * (u < 1 ? 1 : 0) : 0), jit(k) * 0.8 * u); }}><Piece d={["s", 0, 0, 0, size, size, size, i ? "#A9713F" : "#4E5B3E"]} /></Live>)}
        <Tag text={n} p={[0, 0.25, 0.4]} h={0.27} />
      </group>)}
    </>
  ),
});

export const leaf = (): Demo => ({
  goal: "Let the sun shine. Follow the blue water up the leaf's tubes and watch what goes in and comes out.", start: "Let the day pass",
  scene: (t) => (
    <>
      <Piece d={["s", 4.2, 3, -1.2, 1.1, 1.1, 1.1, "#FFD23F"]} /><Halo position={[4.2, 3, -0.6]} size={2.6} color="#FFD66B" power={0.8} />
      <group position={[-0.2, 1.5, 0]} rotation={[0, 0, 0.12]}>
        <Piece d={["s", 0, 0, 0, 5.6, 2.3, 0.25, "#5DB04A"]} /><Piece d={["c", -3.1, -0.25, 0, 0.16, 1.3, 0.16, "#7CA84F", 0, 0, 1.35]} />
        <Live p={[-2.75, 0, 0.16]} move={(g) => g.scale.set(Math.max(0.01, span(t(), 0, 0.45)), 1, 1)}><Piece d={["b", 2.65, 0, 0, 5.3, 0.12, 0.08, "#2E9BD6"]} /></Live>
        {[-1.9, -1.1, -0.3, 0.5, 1.3].map((x, i) => [-1, 1].map((s) => <Live key={`${x}${s}`} p={[x, 0, 0.15]} move={(g) => g.scale.setScalar(Math.max(0.01, span(t(), 0.12 + i * 0.07, 0.5 + i * 0.07)))}><Piece d={["b", 0.35, s * 0.36, 0, 0.95, 0.06, 0.06, "#6CC0EA", 0, 0, s * 0.8]} /></Live>))}
      </group>
      {Array.from({ length: 6 }, (_, k) => <Live key={k} move={(g, s) => { const u = (s * 0.3 + k / 6) % 1; g.visible = t() > 0.3; g.position.set(k % 2 ? 0.5 + u * 1.6 : -3.6 + u * 1.9, k % 2 ? 1.9 + u * 1.3 : 3.1 - u * 1.1, 0.6); }}><Piece d={["s", 0, 0, 0, 0.2, 0.2, 0.2, k % 2 ? "#FFFFFF" : "#8794A1"]} /></Live>)}
      <Swell p={[3, 0.35, 0.6]} by={() => span(t(), 0.5, 1)}>{ring(7, 0.35, (x, z, i) => ["b", x, 0.1 + (i % 2) * 0.2, z, 0.28, 0.28, 0.28, "#FFE9B8"]).map((d, i) => <Piece key={i} d={d} />)}</Swell>
      <Tag text="food made" p={[3, 0.15, 1.2]} h={0.27} /><Tag text="air goes in" p={[-4, 3, 0.6]} h={0.27} /><Tag text="air comes out" p={[1.7, 3.2, 0.6]} h={0.27} />
    </>
  ),
});

/** Animals on lanes, each moving in its own way: [name, way, colour]. */
export const movers = (items: [string, "slither" | "crawl" | "hop" | "swim" | "run" | "surface", string][], goal = "Send them along their lanes. Watch the body, the legs and the path."): Demo => ({
  goal, start: "Go",
  scene: (t) => items.map(([n, way, c], i) => {
    const z = items.length > 2 ? -1.9 + i * 1.15 : -0.6 + i * 1.6, wet = way === "swim" || way === "surface";
    return (
      <group key={n} position={[0, items.length > 2 ? (items.length - 1 - i) * 0.42 : (items.length - 1 - i) * 1.1, z]}>
        <Piece d={["b", 0.6, -0.02, 0, 9, 0.1, 1.05, wet ? "#58B7DB" : "#E8D3A0"]} />
        <Live move={(g, s) => {
          const x = -3.3 + t() * 7.6, go = t() > 0 && t() < 1 ? 1 : 0;
          g.position.set(x, way === "hop" ? Math.abs(Math.sin(t() * 22)) * 0.55 : way === "surface" ? 0.05 + Math.max(0, Math.sin(t() * 12)) * 0.45 : 0.05, way === "slither" ? 0 : 0);
          g.children.forEach((p, k) => { if (way === "slither" || way === "swim" || way === "surface") p.position.z = Math.sin(k * 0.9 - s * 7 * go) * (way === "slither" ? 0.22 : 0.08) * Math.min(1, k / 2); });
        }}>
          {way === "slither" ? Array.from({ length: 9 }, (_, k) => <group key={k}><Piece d={["s", -k * 0.2, 0.14, 0, 0.3, 0.24, 0.26, k ? c : "#8A6A28"]} /></group>)
            : <group><Piece d={["s", 0, 0.34, 0, 1.15, 0.5, 0.5, c]} /><Piece d={["s", 0.62, way === "hop" || way === "run" ? 0.7 : 0.4, 0, 0.38, 0.36, 0.34, c]} /><Piece d={["s", 0.72, way === "hop" || way === "run" ? 0.76 : 0.46, 0.14, 0.07, 0.07, 0.06, "#1D2733"]} />{wet ? <Piece d={["k", -0.7, 0.34, 0, 0.5, 0.45, 0.12, c, 0, 0, -1.5708]} /> : [-0.35, 0.35].map((x) => <Piece key={x} d={["h", x, 0.12, 0.2, 0.13, 0.36, 0.13, c, 0, 0, way === "crawl" ? 0.5 : 0]} />)}</group>}
        </Live>
        <Tag text={n} p={[-4.6, 0.16, 0.4]} h={0.27} />
      </group>
    );
  }),
});

export const flight = (): Demo => ({
  goal: "Build a bird four ways and let it try to fly. How high does each one get?", start: "Let it fly", modes: ["Feathers, hollow bones", "Heavy solid bones", "No feathers", "Carrying a full bladder"],
  scene: (t, m) => {
    const up = [1, 0.25, 0.12, 0.45][m];
    return (
      <>
        {[0, 1, 2, 3].map((k) => <Piece key={k} d={["b", 0, 0.35 + k * 0.85, -1.2, 9.4, 0.03, 0.03, "#8FA3B5"]} />)}
        <Live move={(g, s) => { const k = t(); g.position.set(-3.6 + k * 7, 0.55 + Math.sin(k * 3.14 * (up > 0.9 ? 0.5 : 1)) * 2.2 * up, 0); g.children.forEach((c, i) => { if (i < 2) c.rotation.x = (i ? 1 : -1) * Math.sin(s * 10) * 0.7 * (k > 0 && k < 1 ? 1 : 0.1); }); }}>
          {[1, -1].map((s) => <group key={s}><Piece d={["s", -0.1, 0.15, s * 0.62, m === 2 ? 0.16 : 0.75, 0.06, 1.2, m === 2 ? "#E8B79A" : "#3E7CB1"]} /></group>)}
          <Piece d={["s", 0, 0, 0, 1.2, 0.55, 0.55, m === 2 ? "#E8B79A" : "#5B9BD5"]} /><Piece d={["s", 0.65, 0.22, 0, 0.4, 0.4, 0.36, "#5B9BD5"]} /><Piece d={["k", 0.95, 0.2, 0, 0.14, 0.32, 0.12, "#F2A81D", 0, 0, -1.5708]} /><Piece d={["s", 0.74, 0.3, 0.16, 0.08, 0.08, 0.05, "#1D2733"]} />
          {m === 1 && <Piece d={["r", 0, -0.32, 0, 0.7, 0.3, 0.4, "#6E7780"]} />}{m === 3 && <Piece d={["s", -0.2, -0.36, 0, 0.55, 0.48, 0.45, "#E9D15A"]} />}
        </Live>
      </>
    );
  },
});

export const bites = (items: [string, "front" | "flat" | "sharp" | "tube", string][], goal: string): Demo => ({
  goal, start: "Let it eat", modes: items.map((i) => i[0]),
  scene: (t, m) => {
    const [, kind, food] = items[m];
    return (
      <>
        <Piece d={["r", 2.4, 0.95, 0, 2, 0.9, 0.9, food]} />{kind !== "tube" && [0, 1, 2, 3, 4, 5].map((i) => <Swell key={`${m}${i}`} p={[1.4 + (i % 3) * 0.3, 1.32 - Math.floor(i / 3) * 0.5, 0.2]} by={() => (kind === "front" ? span(t(), i * 0.14, 0.15 + i * 0.14) : kind === "sharp" ? span(t(), Math.floor(i / 3) * 0.4, 0.2 + Math.floor(i / 3) * 0.4) : span(t(), 0.1, 1) * 0.7)}><Piece d={["s", 0, 0, 0.1, 0.5, 0.5, 0.9, "#FFF6E4"]} /></Swell>)}
        {[1, -1].map((s) => (
          <Live key={s} p={[-1.4, 1, 0]} move={(g, k) => { const open = kind === "tube" ? 0 : Math.abs(Math.sin(k * (kind === "sharp" ? 3 : 8))) * (t() > 0 && t() < 1 ? 1 : 0.4); g.rotation.z = s * (0.08 + open * 0.22); g.position.x = -1.4 + (kind === "tube" ? 0.2 : t() * 0.55); g.position.z = kind === "flat" ? Math.sin(k * 6) * 0.16 * s : 0; }}>
            <Piece d={["r", 0.6, s * 0.35, 0, 2.6, 0.4, 0.8, "#D98C7A"]} />
            {kind === "front" && [-0.1, 0.1].map((z) => <Piece key={z} d={["r", 1.7, s * 0.04, z * 1.4, 0.22, 0.55, 0.24, "#FFF9E8"]} />)}
            {kind === "flat" && [0, 1, 2, 3, 4].map((i) => <Piece key={i} d={["r", -0.2 + i * 0.4, s * 0.1, 0.2, 0.36, 0.2, 0.4, "#FFF9E8"]} />)}
            {kind === "sharp" && [0, 1, 2, 3, 4, 5].map((i) => <Piece key={i} d={["k", 0 + i * 0.33, s * 0.06, 0.25, 0.22, i > 3 ? 0.55 : 0.32, 0.2, "#FFF9E8", s > 0 ? 3.1416 : 0]} />)}
          </Live>
        ))}
        {kind === "tube" && <><Live p={[0.3, 1, 0]} move={(g) => { g.scale.x = 0.3 + span(t(), 0, 0.3) * 0.7; }}><Piece d={["c", 0.75, 0, 0, 0.1, 1.5, 0.1, "#38424D", 0, 0, 1.5708]} /></Live>{[0, 1, 2].map((i) => <Live key={i} move={(g, k) => { g.visible = t() > 0.3; g.position.set(1.7 - ((k + i * 0.33) % 1) * 1.4, 1, 0.1); }}><Piece d={["s", 0, 0, 0, 0.16, 0.16, 0.16, "#E0356F"]} /></Live>)}</>}
        <Tag text="mouth" p={[-1.1, 0.3, 0.6]} h={0.27} /><Tag text="food" p={[2.4, 0.3, 0.6]} h={0.27} />
      </>
    );
  },
});

/** A sheet of cells under the lens: [label, gap, wall, cell colour, wall colour, extra]. */
export type Cells = [string, number, number, string, string, ("nucleus" | "vacuole" | "divide" | "round" | "")?];
export const cells = (items: Cells[], goal: string): Demo => ({
  goal, start: "Focus and watch", modes: items.length > 1 ? items.map((i) => i[0]) : undefined,
  scene: (t, m) => {
    const [, gap, wall, c, w, extra] = items[m];
    return (
      <group position={[0, 1.6, 0]} rotation={[-0.12, 0, 0]}>
        <Piece d={["b", 0, 0, -0.4, 9, 3.3, 0.1, "#FFFFFF"]} />
        {Array.from({ length: 18 }, (_, i) => {
          const x = -3.75 + (i % 6) * 1.5 + (Math.floor(i / 6) % 2 ? 0.2 : -0.2), y = 1.05 - Math.floor(i / 6) * 1.05, W = 1.5 - gap, H = 1.05 - gap * 0.7;
          const k = extra === "round" ? "s" : "r";
          return (
            <Live key={`${m}${i}`} p={[x, y, 0]} move={(g) => { const u = span(t(), 0, 0.3); g.position.z = (1 - u) * 0.4; g.scale.setScalar(0.8 + u * 0.2); }}>
              <Piece d={[k, 0, 0, -0.12, W, H, 0.24, w]} /><Piece d={[k, 0, 0, 0.02, W - wall, H - wall, 0.24, c]} />
              {(extra === "nucleus" || extra === "round") && <Piece d={["s", 0.12, 0.05, 0.12, 0.34, 0.32, 0.2, "#7B3FA0"]} />}
              {extra === "vacuole" && <Piece d={["s", 0, 0, 0.1, W * 0.6, H * 0.55, 0.16, "#D7F0FA"]} />}
              {extra === "divide" && <><Live p={[0, 0, 0.14]} move={(g) => { g.position.x = -span(t(), 0.3, 0.7) * 0.3; }}><Piece d={["s", 0, 0, 0, 0.36, 0.34, 0.2, "#7B3FA0"]} /></Live><Live p={[0, 0, 0.14]} move={(g) => { g.position.x = span(t(), 0.3, 0.7) * 0.3; }}><Piece d={["s", 0, 0, 0, 0.36, 0.34, 0.2, "#7B3FA0"]} /></Live><Swell up p={[0, 0, 0.16]} by={() => span(t(), 0.65 + (i % 5) * 0.05, 0.95)}><Piece d={["b", 0, 0, 0, 0.09, H, 0.05, w]} /></Swell></>}
            </Live>
          );
        })}
      </group>
    );
  },
});

export const osmosis = (): Demo => ({
  goal: "Put the cell in plain water, then in very salty water. Watch the blue water dots and the size of the cell.", start: "Wait and watch", modes: ["Plain water outside", "Same as inside", "Very salty water outside"],
  scene: (t, m) => {
    const dir = [1, 0, -1][m];
    return (
      <>
        {bench}<Clear p={[0, 1.55, 0]} s={[8, 2.6, 1.3]} c={["#CBE9F7", "#BFE0D8", "#E3D5F5"][m]} o={0.5} />
        <Live p={[0, 1.55, 0]} move={(g, s) => { const u = 1 + dir * t() * 0.38; g.scale.set(u * (1 + Math.sin(s * 2) * 0.01), u, u); }}><mesh><sphereGeometry args={[0.85, 32, 24]} /><meshPhysicalMaterial color="#F2A0B5" transparent opacity={0.75} roughness={0.3} /></mesh><Piece d={["s", 0, 0, 0.7, 0.5, 0.5, 0.3, "#9C3D63"]} /></Live>
        {Array.from({ length: 24 }, (_, i) => <Live key={i} move={(g, s) => { const a = (i / 24) * 6.283, out = dir === 0 ? i % 2 : dir < 0; const u = (s * 0.35 + ((i * 5) % 12) / 12) % 1, r = out ? 0.6 + u * 1.5 : 2.1 - u * 1.5; g.position.set(Math.cos(a) * r * 1.5, 1.55 + Math.sin(a) * r * 0.55, 0.72); g.visible = t() > 0; }}><Piece d={["s", 0, 0, 0, 0.13, 0.13, 0.13, "#1F86C9"]} /></Live>)}
        {m > 0 && Array.from({ length: m === 2 ? 26 : 8 }, (_, i) => <Piece key={i} d={["b", (i % 2 ? 1 : -1) * (2 + (i % 7) * 0.27), 0.6 + ((i * 7) % 18) * 0.11, 0.4, 0.13, 0.13, 0.13, "#FFFFFF", i, i, 0]} />)}
      </>
    );
  },
});

export const coverslip = (): Demo => ({
  goal: "Put the thin glass cover on the wet slide in two ways. Look at what gets trapped.", start: "Put the cover on", modes: ["Drop it flat", "Lower one edge slowly"],
  scene: (t, m) => (
    <>
      {bench}<Clear p={[0, 0.36, 0]} s={[6, 0.14, 1.6]} o={0.7} /><Piece d={["s", 0, 0.48, 0, 2.6, 0.18, 1.2, "#9AD4EE"]} /><Piece d={["r", 0, 0.55, 0, 1.3, 0.1, 0.6, "#F2A9C7"]} />
      <Live p={[-1.3, 0.66, 0]} move={(g) => { g.rotation.z = m ? 0.95 * (1 - t()) : 0; g.position.y = m ? 0.66 : 0.66 + (1 - span(t(), 0, 0.35)) * 1.7; }}><Clear p={[1.3, 0, 0]} s={[2.6, 0.06, 1.4]} c="#8FD0EE" o={0.75} />{!!m && <Piece d={["c", 2.75, 0.25, 0, 0.05, 1.1, 0.05, "#6E7780", 0, 0, -0.6]} />}</Live>
      {/* The view down the lens. */}
      <Piece d={["c", 3.9, 2.1, -0.5, 2.2, 0.1, 2.2, "#FFFFFF", 1.5708]} /><Piece d={["t", 3.9, 2.1, -0.42, 2.2, 0.14, 1, "#5B6B7A"]} />{Array.from({ length: 7 }, (_, i) => <Piece key={i} d={["r", 3.4 + (i % 3) * 0.5, 1.6 + Math.floor(i / 3) * 0.48, -0.43, 0.42, 0.4, 0.04, "#F2A9C7"]} />)}
      {!m && Array.from({ length: 8 }, (_, i) => <Swell key={i} p={[3.4 + ((i * 3) % 8) * 0.14, 1.5 + ((i * 5) % 8) * 0.16, -0.36]} by={() => span(t(), 0.35, 0.6)}><Piece d={["t", 0, 0, 0, 0.2 + (i % 3) * 0.12, 0.05, 1, "#38424D"]} /></Swell>)}
    </>
  ),
});

/* ── soil, fields, forests ── */

export const soils = (): Demo => ({
  goal: "Rain on the same soil, treated in two ways. Watch how much water runs straight through and how the soil looks.", start: "Let it rain",
  scene: (t) => ([["Soil with manure", "#5B3B22", 0.25, 1], ["Soil with fertiliser salts", "#A98455", 0.85, 0]] as const).map(([n, c, run, crumbs], i) => (
    <group key={n} position={[i ? 2.4 : -2.4, 0, 0]}>
      <Piece d={["c", 0, 1.75, 0, 2.2, 1.3, 1.5, c]} />{Array.from({ length: 16 }, (_, k) => <Piece key={k} d={["s", Math.cos(k * 2.4) * 0.95, 1.2 + (k % 6) * 0.2, 0.62 + (k % 3) * 0.05, crumbs ? 0.3 : 0.12, crumbs ? 0.24 : 0.1, 0.2, crumbs ? (k % 2 ? "#7A5230" : "#2F1D10") : k % 3 ? "#C9A877" : "#FFFFFF"]} />)}
      <Piece d={["g", 0, 0.5, 0, 1.7, 0.9, 1.3, "#DDEFF8"]} /><Swell up p={[0, 0.06, 0]} by={() => span(t(), 0.3, 1) * run}><Piece d={["c", 0, 0.42, 0, 1.6, 0.84, 1.2, "#5BB8E0"]} /></Swell>
      {Array.from({ length: 12 }, (_, k) => <Live key={k} move={(g, s) => { g.visible = t() > 0 && t() < 0.8; g.position.set(jit(k) * 1.9, 3.7 - ((s * 1.6 + k / 12) % 1) * 1.3, jit(k + 3)); }}><Piece d={["s", 0, 0, 0, 0.07, 0.18, 0.07, "#2E9BD6"]} /></Live>)}
      {[0, 1].map((k) => <Live key={k} move={(g, s) => { g.visible = t() > 0.25 && t() < 0.98 && (k === 0 || !crumbs); g.position.set(k * 0.3 - 0.1, 1.05 - ((s * (crumbs ? 0.6 : 1.7) + k / 2) % 1) * 0.8, 0.3); }}><Piece d={["s", 0, 0, 0, 0.1, 0.16, 0.1, "#2E9BD6"]} /></Live>)}
      <Tag text={n} p={[0, 0.02, 0.95]} h={0.27} />
    </group>
  )),
});

export const tools = (): Demo => ({
  goal: "Pull each tool across the same field and look at the ground behind it. Which one looks like the tool in the question?", start: "Pull it across", modes: ["Tool 1", "Tool 2", "Tool 3", "Tool 4"],
  scene: (t, m) => (
    <>
      <Piece d={["b", 0, 0.1, 0, 10, 0.2, 2.2, "#8A5A34"]} />
      {Array.from({ length: 24 }, (_, i) => {
        const x = -4.4 + (i % 12) * 0.8, z = i > 11 ? 0.6 : -0.4, done = () => span(t(), (x + 4.4) / 9.4, (x + 4.6) / 9.4);
        if (m === 0) return <group key={`${m}${i}`} position={[x, 0.2, z]}>{i % 3 === 0 ? <Plant name="Mustard" scale={0.5} /> : <Live move={(g) => { g.rotation.z = done() * 1.5; g.scale.setScalar(1 - done() * 0.5); }}>{[-0.4, 0, 0.4].map((a) => <Piece key={a} d={["k", a * 0.3, 0.2, 0, 0.09, 0.45, 0.09, "#4F9A3C", 0, 0, -a]} />)}</Live>}</group>;
        if (m === 1) return <Live key={`${m}${i}`} p={[x, 0.2, z]} move={(g) => g.scale.set(1, Math.max(0.08, 1 - done()), 1)}><Piece d={["d", 0, 0, 0, 0.8, 0.5 + jit(i) * 0.5, 0.9, "#A06B3F"]} /></Live>;
        if (m === 2) return <Swell key={`${m}${i}`} p={[x, 0.22, z]} by={done}><Piece d={["s", 0, 0.02, 0, 0.16, 0.12, 0.16, "#F4D35E"]} /><Piece d={["b", 0, 0, 0, 0.8, 0.02, 0.12, "#6B4427"]} /></Swell>;
        return <group key={`${m}${i}`} position={[x, 0.2, z]}><Live move={(g) => { g.scale.y = Math.max(0.12, 1 - done()); }}><Piece d={["c", 0, 0.35, 0, 0.05, 0.7, 0.05, "#D9A92E"]} /><Piece d={["s", 0, 0.75, 0, 0.16, 0.34, 0.16, "#E8C541"]} /></Live></group>;
      })}
      <Live move={(g) => { g.position.set(-4.8 + t() * 9.4, 0.2, 0.1); }}>
        {m === 0 && <S solids={[["c", 0, 0.9, 0, 0.09, 2, 0.09, "#B9824E", 0, 0, -0.7], ["b", -0.65, 0.12, 0, 0.12, 0.3, 1, "#7B8794", 0, 0, 0.4]]} />}
        {m === 1 && <S solids={[["b", 0, 0.2, 0, 0.35, 0.35, 2.1, "#B9824E"], ["c", 0.7, 0.6, 0, 0.07, 1.5, 0.07, "#8A6243", 0, 0, -1]]} />}
        {m === 2 && <S solids={[["k", 0, 1.35, 0, 0.9, 0.8, 0.9, "#3E8FD0", 3.1416], ...[-0.6, 0, 0.6].map((z): Solid => ["c", 0, 0.5, z, 0.1, 1, 0.1, "#7B8794"]), ["b", 0, 0.95, 0, 0.3, 0.14, 1.7, "#2E6BD6"]]} />}
        {m === 3 && <S solids={[["r", 0, 0.85, 0, 1.4, 1, 1.4, "#E2483D"], ["b", 0.2, 1.6, 0, 0.7, 0.6, 0.9, "#CDEBFA"], ["c", 0.95, 0.35, 0, 0.6, 2.1, 0.6, "#F2B134", 1.5708], ["c", -0.4, 0.3, 0.75, 0.6, 0.2, 0.6, "#38424D", 1.5708]]} />}
      </Live>
    </>
  ),
});

export const flood = (): Demo => ({
  goal: "Send heavy rain onto a hill with trees and onto a bare hill. Watch the village at the bottom.", start: "Let it rain",
  scene: (t) => [0, 1].map((bare) => (
    <group key={bare} position={[bare ? 2.7 : -2.7, 0, 0]}>
      <Piece d={["b", 0, 0.05, 0, 5, 0.1, 1.9, "#C9B07A"]} />
      {[0, 1, 2, 3].map((k) => <Piece key={k} d={["b", -1.6 + k * 0.35, 0.2 + (3 - k) * 0.22, 0, 1.8 - k * 0.3, 0.42, 1.8, bare ? "#B98A5A" : "#7FB65C"]} />)}
      {!bare && [0, 1, 2, 3, 4].map((k) => <group key={k} position={[-2.2 + k * 0.42, 1.05 - k * 0.12, (k % 2) * 0.6 - 0.2]}><Piece d={["c", 0, 0.3, 0, 0.12, 0.7, 0.12, "#7A5638"]} /><Piece d={["s", 0, 0.85, 0, 0.75, 0.75, 0.7, "#3F8F4C"]} /></group>)}
      {[1.1, 1.9].map((x) => <group key={x} position={[x, 0.1, 0]}><Piece d={["b", 0, 0.32, 0, 0.6, 0.64, 0.7, "#FFE1C4"]} /><Piece d={["k", 0, 0.85, 0, 1, 0.5, 1, "#D1422F", 0, 0.78]} /></group>)}
      <Live p={[1.3, 0.1, 0.05]} move={(g) => g.scale.set(1, Math.max(0.01, span(t(), 0.25, 1) * (bare ? 1 : 0.16)), 1)}><mesh position={[0, 0.3, 0]}><boxGeometry args={[2.4, 0.6, 1.95]} /><meshStandardMaterial color={bare ? "#A98B5E" : "#5BB8E0"} transparent opacity={0.8} /></mesh></Live>
      {Array.from({ length: 16 }, (_, k) => <Live key={k} move={(g, s) => { g.visible = t() > 0 && t() < 0.95; g.position.set(jit(k) * 4.6, 3.6 - ((s * 1.5 + k / 16) % 1) * 2.4, jit(k + 4)); }}><Piece d={["s", 0, 0, 0, 0.06, 0.24, 0.06, "#2E9BD6"]} /></Live>)}
      <Tag text={bare ? "trees cut down" : "trees kept"} p={[-0.9, 0.12, 1.1]} h={0.27} />
    </group>
  )),
});

export const balloon = (): Demo => ({
  goal: "Feed the yeast with sugar in a closed bottle. Watch the bubbles and the balloon, and count what comes out for each sugar.", start: "Let it work",
  scene: (t) => (
    <>
      {bench}
      <group position={[-2, 0.24, 0]}><Piece d={["g", 0, 0.8, 0, 1.6, 1.6, 1.4, "#DDEFF8"]} /><Mix d={["c", 0, 0.55, 0, 1.5, 1, 1.3, ""]} stops={["#F3E3B5", "#E8CF8B"]} t={t} opacity={0.75} /><Piece d={["g", 0, 1.8, 0, 0.5, 0.5, 0.5, "#DDEFF8"]} /><Live p={[0, 2, 0]} move={(g) => g.scale.setScalar(0.25 + t() * 0.95)}><Piece d={["s", 0, 0.55, 0, 1, 1.15, 1, "#E0356F"]} /></Live>{Array.from({ length: 10 }, (_, k) => <Live key={k} move={(g, s) => { g.visible = t() > 0.05; g.position.set(jit(k) * 0.9, 0.1 + ((s * 0.6 + k / 10) % 1), 0.5); }}><Piece d={["s", 0, 0, 0, 0.12, 0.12, 0.12, "#FFFFFF"]} /></Live>)}</group>
      {/* One sugar goes in; the pieces it turns into come out. */}
      <group position={[2, 1.5, 0]}><Live move={(g) => g.scale.setScalar(Math.max(0.001, 1 - span(t(), 0.2, 0.5)))}><Piece d={["c", 0, 0, 0, 1, 0.24, 1, "#F2B134", 1.5708]} /></Live>
        {[[-1, 0.5, "#6E7780"], [1, 0.5, "#6E7780"], [-1, -0.6, "#4FA88F"], [1, -0.6, "#4FA88F"]].map(([x, y, c], i) => <Live key={i} move={(g) => { const u = span(t(), 0.35, 0.8); g.position.set((x as number) * u, (y as number) * u, 0); g.scale.setScalar(Math.max(0.001, u)); }}><Piece d={["s", 0, 0, 0, 0.5, 0.5, 0.4, c as string]} /><Tag text={i < 2 ? "CO2" : "ethanol"} p={[0, 0, 0.28]} h={0.24} /></Live>)}
        <Tag text="1 glucose" p={[0, 1.1, 0.2]} h={0.27} /></group>
    </>
  ),
});

/* ── forces ── */

/** Pull the same box over different floors: [floor, colour, grip 0…1]. */
export const pull = (floors: [string, string, number, ("wheels" | "")?][], goal = "Pull harder and harder on the same box. On each floor, when does it start to move?"): Demo => ({
  goal, start: "Pull harder",
  scene: (t) => floors.map(([n, c, grip, wheels], i) => {
    const y = (floors.length - 1 - i) * 1.08, z = i * 0.6 - 0.8;
    const go = () => Math.max(0, t() - grip);
    return (
      <group key={n} position={[0, y, z]}>
        <Piece d={["b", 0.6, -0.04, 0, 9.2, 0.16, 0.95, c]} />{grip > 0.3 && Array.from({ length: 30 }, (_, k) => <Piece key={k} d={["k", -3.8 + k * 0.3, 0.07, 0.35, 0.14, 0.12, 0.14, "#6B4427"]} />)}
        <Live move={(g, s) => { const u = go(); g.position.x = -2.6 + Math.min(4.6, u * u * 9 + u * 1.6) + (t() > 0.05 && !u ? Math.sin(s * 40) * 0.012 : 0); }}>
          <Piece d={["r", 0, wheels ? 0.52 : 0.4, 0, 1, 0.7, 0.75, "#E9A84C"]} />{wheels && [-0.3, 0.3].map((x) => <Piece key={x} d={["c", x, 0.14, 0.3, 0.26, 0.12, 0.26, "#38424D", 1.5708]} />)}
          <Live move={(g) => { g.scale.x = Math.max(0.05, t()); }} p={[0.55, 0.42, 0]}><Arrow p={[0, 0, 0]} len={1.5} c="#1F9D55" /></Live>
          <Live move={(g) => { g.scale.x = Math.max(0.05, Math.min(t(), grip)); }} p={[-0.55, 0.12, 0.3]}><Arrow p={[0, 0, 0]} len={1.5} c="#D1422F" r={Math.PI} /></Live>
        </Live>
        <Tag text={n} p={[-4.4, 0.25, 0.5]} h={0.27} />
      </group>
    );
  }),
});

export const squeeze = (): Demo => ({
  goal: "Press the block harder between the two boards. When does it stop sliding down? Look at the arrows on it.", start: "Press harder",
  scene: (t) => (
    <>
      {[-1, 1].map((s) => <Live key={s} move={(g) => { g.position.x = s * (1.25 - Math.min(0.3, t() * 1.5)); }}><Piece d={["r", 0, 1.7, 0, 0.35, 2.8, 1.4, "#5B9BD5"]} /><Arrow p={[s * 1.6, 1.8, 0.2]} len={0.5 + 0.6} c="#1F9D55" r={s > 0 ? Math.PI : 0} /></Live>)}
      <Live move={(g, s) => { const hold = t() > 0.5; g.position.y = hold ? 1.9 : 2.5 - (((s * 0.35) % 1) * 1.7) * (1 - t()); }}><Piece d={["r", 0, 0, 0, 1.45, 0.9, 1, "#E9A84C"]} /><Arrow p={[0, -0.45, 0.6]} len={0.75} c="#D1422F" r={-1.5708} /><Live p={[0, 0.45, 0.6]} move={(g) => { g.scale.y = Math.max(0.05, Math.min(1, t() * 2)); }}><Arrow p={[0, 0, 0]} len={0.75} c="#8E5EA2" r={1.5708} /></Live></Live>
      <Tag text="weight" p={[1.9, 0.6, 0.9]} h={0.27} bg="#FBD9D3" />
    </>
  ),
});

export const ice = (): Demo => ({
  goal: "Walk across the ice with long steps, then with short steps. Watch the feet and how far they slip.", start: "Walk", modes: ["Long steps", "Short steps"],
  scene: (t, m) => {
    const slip = (u: number) => (m ? 0 : u > 0.45 ? 1 : 0);
    return (
      <>
        <Piece d={["b", 0, 0.05, 0, 10.4, 0.1, 2, "#CDEBFA"]} />
        <Live p={[0, 0.1, 0]} move={(g) => { const f = slip(t()) * span(t(), 0.45, 0.6); g.rotation.z = f * 1.25; g.position.set(f * -0.2, 0.1 + f * 0.1, 0); }}><Runner x={() => -4 + Math.min(m ? 1 : 0.45, t()) * 7.5 * (m ? 0.9 : 1)} shirt="#E2483D" scale={1.15} /></Live>
        {Array.from({ length: m ? 14 : 5 }, (_, i) => <Live key={`${m}${i}`} move={(g) => { g.visible = t() > (i + 1) / (m ? 15 : 9); }}><Piece d={["s", -3.9 + i * (m ? 0.48 : 0.85), 0.11, 0.55 + (i % 2) * 0.25, m ? 0.24 : 0.6, 0.02, 0.12, "#4A90B8"]} /></Live>)}
      </>
    );
  },
});

export const puck = (): Demo => ({
  goal: "Slide the puck on smooth ice. Every flash marks one second. Compare gliding with being pushed all the way.", start: "Slide it", modes: ["No push while it slides", "Keep pushing"],
  scene: (t, m) => {
    const f = (u: number) => (m ? u * u : u) * 8 - 4;
    return (
      <>
        <Piece d={["b", 0, 0.4, 0, 10.4, 0.8, 2, "#CDEBFA"]} />
        <Live move={(g) => { g.position.set(f(t()), 0.95, 0); }}><Piece d={["c", 0, 0, 0, 0.9, 0.28, 0.9, "#2B3FA0"]} />{!!m && <Arrow p={[-1.4, 0.35, 0]} len={0.9} c="#1F9D55" />}</Live>
        {Array.from({ length: 9 }, (_, i) => <Live key={`${m}${i}`} move={(g) => { g.visible = t() >= i / 8; }}><Piece d={["c", f(i / 8), 1.8, -0.6, 0.3, 0.1, 0.3, "#E4572E", 1.5708]} /><Piece d={["b", f(i / 8), 1.3, -0.6, 0.03, 0.9, 0.03, "#E4572E"]} /></Live>)}
      </>
    );
  },
});

export const gun = (): Demo => ({
  goal: "Fire the cannon and compare how fast the ball and the cannon move apart. Then try a heavier cannon.", start: "Fire", modes: ["Light cannon", "Heavy cannon"],
  scene: (t, m) => (
    <>
      <Piece d={["b", 0, 0.05, 0, 10.4, 0.1, 1.8, "#AEB9C4"]} />
      <Live move={(g) => { g.position.x = -0.9 - span(t(), 0.1, 1) * (m ? 0.8 : 2.4); }}><Piece d={["c", 0, 1.05, 0, m ? 0.95 : 0.6, 2, m ? 0.95 : 0.6, "#4A5560", 0, 0, 1.5708]} />{[-0.5, 0.5].map((x) => <Piece key={x} d={["c", x, 0.42, 0.45, 0.66, 0.16, 0.66, "#B9824E", 1.5708]} />)}</Live>
      <Live move={(g) => { g.position.set(0.1 + span(t(), 0.1, 1) * 4.8, 1.05, 0); }}><Piece d={["s", 0, 0, 0, 0.5, 0.5, 0.5, "#1D2733"]} /></Live>
      <Live move={(g) => { const u = span(t(), 0.1, 0.3); g.visible = u > 0 && u < 1; g.position.set(0.3, 1.05, 0.2); g.scale.setScalar(0.4 + u * 1.4); }}><Piece d={["s", 0, 0, 0, 0.6, 0.6, 0.6, "#FFB347"]} /></Live>
      {Array.from({ length: 11 }, (_, i) => <Piece key={i} d={["b", -5 + i, 0.12, 0.85, 0.05, 0.05, 0.2, "#FFFFFF"]} />)}
    </>
  ),
});

export const dip = (): Demo => ({
  goal: "Hang a stone on a spring balance and lower it into water. Watch the pointer and the water level.", start: "Lower the stone",
  scene: (t) => {
    const low = () => span(t(), 0, 1) * 1.1;
    return (
      <>
        <Piece d={["b", 0, 3.35, -0.4, 3, 0.14, 0.4, "#5B6B7A"]} /><Piece d={["b", 1.4, 1.7, -0.4, 0.14, 3.3, 0.14, "#5B6B7A"]} />
        <Live move={(g) => { g.position.y = 0.55 - low() * 0.5; }}><Piece d={["r", 0, 2.35, 0, 0.6, 1.1, 0.2, "#FFFFFF"]} />{[0, 1, 2, 3, 4].map((k) => <Piece key={k} d={["b", 0.12, 2.75 - k * 0.2, 0.11, 0.2, 0.025, 0.02, "#1D2733"]} />)}<Live move={(g) => { g.position.y = 1.98 + span(t(), 0.3, 0.8) * 0.4; }}><Piece d={["b", 0, 0, 0.14, 0.5, 0.05, 0.03, "#E2483D"]} /></Live>
          <Live move={(g) => { g.position.y = -low() * 0.35 + span(t(), 0.3, 0.8) * 0.12; }}><Piece d={["c", 0, 1.5, 0, 0.03, 0.8, 0.03, "#5B4636"]} /><Piece d={["s", 0, 0.95, 0, 0.75, 0.65, 0.65, "#8B7D6B"]} /></Live></Live>
        <Piece d={["g", 0, 0.6, 0, 1.9, 1.2, 1.7, "#DDEFF8"]} /><Live move={(g) => { g.scale.y = 1 + span(t(), 0.3, 0.8) * 0.22; }}><Mix d={["c", 0, 0.42, 0, 1.8, 0.8, 1.6, ""]} stops={["#5BB8E0", "#5BB8E0"]} t={t} opacity={0.55} /></Live>
      </>
    );
  },
});

export const lap = (): Demo => ({
  goal: "Walk round the ring and stop half way. The red line runs straight from the start to where you are.", start: "Walk round",
  scene: (t) => (
    <group position={[0, 0.1, 0]}>
      <Piece d={["t", 0, 0.05, 0, 5.4, 0.16, 1, "#B9824E", 1.5708]} />
      <Live move={(g) => { const a = Math.PI - t() * 6.283; g.position.set(Math.cos(a) * 2.7, 0.1, -Math.sin(a) * 2.7 * 1); g.rotation.y = 0; }}><Piece d={["h", 0, 0.45, 0, 0.34, 0.8, 0.34, "#2B3FA0"]} /><Piece d={["s", 0, 1.02, 0, 0.36, 0.36, 0.36, "#C98F62"]} /></Live>
      <Live p={[-2.7, 0.14, 0]} move={(g) => { const a = Math.PI - t() * 6.283, x = Math.cos(a) * 2.7 + 2.7, z = -Math.sin(a) * 2.7; g.rotation.y = -Math.atan2(z, x); g.scale.x = Math.max(0.001, Math.hypot(x, z)); }}><Piece d={["b", 0.5, 0, 0, 1, 0.07, 0.1, "#E2483D"]} /></Live>
      <Piece d={["s", 0, 0.08, 0, 0.16, 0.1, 0.16, "#1D2733"]} /><Tag text="start" p={[-3.4, 0.35, 0.3]} h={0.3} /><Tag text="centre" p={[0, 0.35, 0.2]} h={0.27} />
    </group>
  ),
});

export const shove = (): Demo => ({
  goal: "Stand on wheels and push the wall. The wall stays. Which way do you go, and what pushed you?", start: "Push the wall",
  scene: (t) => (
    <>
      <Piece d={["b", 3.2, 1.6, 0, 0.6, 3.2, 2, "#D9775A"]} />{Array.from({ length: 12 }, (_, i) => <Piece key={i} d={["b", 2.89, 0.3 + Math.floor(i / 2) * 0.52, i % 2 ? 0.5 : -0.4, 0.02, 0.04, 1, "#FFFFFF"]} />)}
      <Live move={(g) => { const u = span(t(), 0.2, 1); g.position.x = 1.9 - u * (2 - u) * 4.4; }}>
        <Piece d={["r", 0, 0.3, 0, 1.3, 0.12, 0.7, "#2B3FA0"]} />{[-0.45, 0.45].map((x) => <Piece key={x} d={["c", x, 0.14, 0.25, 0.26, 0.12, 0.26, "#38424D", 1.5708]} />)}
        <Piece d={["h", 0, 0.8, 0, 0.36, 0.9, 0.36, "#34495E"]} /><Piece d={["h", 0, 1.55, 0, 0.5, 0.95, 0.44, "#E9A84C"]} /><Piece d={["s", 0.05, 2.25, 0, 0.46, 0.46, 0.44, "#C98F62"]} /><Piece d={["h", 0.45, 1.75, 0.2, 0.16, 0.85, 0.16, "#C98F62", 0, 0, 1.5708]} />
      </Live>
      <Live move={(g) => { g.visible = t() > 0.05 && t() < 0.35; }}><Arrow p={[2.1, 2.5, 0.4]} len={0.7} c="#1F9D55" /><Arrow p={[2.6, 1.2, 0.6]} len={0.9} c="#D1422F" r={Math.PI} /></Live>
    </>
  ),
});

export const curve = (): Demo => ({
  goal: "Plot how far the ball has gone after each second. Join the dots with your eye. What shape is it?", start: "Roll and plot", modes: ["It speeds up", "It keeps one speed"],
  scene: (t, m) => {
    const f = (u: number) => (m ? u : u * u) * 2.6;
    return (
      <>
        <Piece d={["b", 0, 1.65, -0.2, 7, 3.1, 0.08, "#FFFFFF"]} />{Array.from({ length: 8 }, (_, i) => <Piece key={i} d={["b", -3 + i * 0.85, 1.65, -0.14, 0.015, 2.8, 0.01, "#CBD5E1"]} />)}{Array.from({ length: 6 }, (_, i) => <Piece key={i} d={["b", 0, 0.3 + i * 0.52, -0.14, 6, 0.015, 0.01, "#CBD5E1"]} />)}
        <Piece d={["b", -3, 1.65, -0.1, 0.05, 2.8, 0.03, "#1D2733"]} /><Piece d={["b", 0, 0.3, -0.1, 6, 0.05, 0.03, "#1D2733"]} />
        {Array.from({ length: 25 }, (_, i) => <Live key={`${m}${i}`} move={(g) => { g.visible = t() >= i / 24; }}><Piece d={["s", -3 + (i / 24) * 5.9, 0.3 + f(i / 24), 0, 0.15, 0.15, 0.1, "#E2483D"]} /></Live>)}
        <Tag text="distance" p={[-4.2, 2.8, 0]} h={0.27} /><Tag text="time" p={[3.6, 0.25, 0.1]} h={0.27} />
      </>
    );
  },
});

export const day = (): Demo => ({
  goal: "Let a day pass. Watch the animals at the tree, the cloth in the leaf dye, and the two thermometers.", start: "Let the day pass",
  scene: (t) => (
    <>
      <Live move={(g) => { const a = t() * 3.14; g.position.set(-Math.cos(a) * 4.8, 1.4 + Math.sin(a) * 1.9, -2.4); }}><Piece d={["s", 0, 0, 0, 0.8, 0.8, 0.4, "#FFC928"]} /></Live>
      <group position={[-3.2, 0, 0]}><Piece d={["c", 0, 0.8, 0, 0.32, 1.6, 0.32, "#8A6243"]} />{[[0, 2.1, 1.7], [-0.7, 1.7, 1.1], [0.7, 1.75, 1.1]].map(([x, y, s]) => <Piece key={x} d={["s", x, y, 0, s, s * 0.8, s * 0.8, "#4FA85A"]} />)}{[-0.6, 0.1, 0.6].map((x) => <Piece key={x} d={["s", x, 1.9, 0.6, 0.2, 0.2, 0.2, "#E2483D"]} />)}
        <Live move={(g, s) => { const u = span(t(), 0.05, 0.4); g.position.set(-1.6 + u * 1.75, 2.9 - u * 0.75 + Math.sin(s * 8) * 0.06 * (1 - u), 0.7); }}><Piece d={["s", 0, 0, 0, 0.36, 0.26, 0.24, "#2E86AB"]} /><Piece d={["k", 0.24, 0.03, 0, 0.1, 0.16, 0.08, "#F2A81D", 0, 0, -1.5708]} /></Live>
        <Live move={(g) => { g.position.x = 2 - span(t(), 0.1, 0.5) * 1.1; }}><Piece d={["s", 0, 0.45, 0.7, 0.7, 0.42, 0.34, "#C98A52"]} /><Live p={[-0.4, 0.6, 0.7]} move={(g, s) => { g.rotation.z = t() > 0.5 ? Math.sin(s * 5) * 0.15 : 0; }}><Piece d={["s", 0, 0, 0, 0.3, 0.26, 0.24, "#C98A52"]} /></Live>{[-0.2, 0.2].map((x) => <Piece key={x} d={["c", x, 0.14, 0.7, 0.08, 0.4, 0.08, "#8A5A34"]} />)}</Live></group>
      <group position={[0.6, 0, 0.2]}><Piece d={["c", 0, 0.4, 0, 1.6, 0.8, 1.3, "#B9824E"]} /><Piece d={["c", 0, 0.81, 0, 1.45, 0.02, 1.15, "#26408B"]} /><Live move={(g) => { const u = t(); g.position.y = 1.7 - Math.sin(span(u, 0.1, 0.8) * 3.14) * 1.1; }}><Piece d={["b", 0, 1.05, 0, 0.06, 0.8, 0.06, "#8A6243"]} /><Mix d={["b", 0, 0.3, 0, 0.9, 0.8, 0.06, ""]} stops={["#FFFFFF", "#FFFFFF", "#3552A8", "#3552A8"]} t={t} /></Live><Tag text="dye from leaves" p={[0, 0.3, 0.72]} h={0.27} /></group>
      {[["shade", 2.9, 0.35], ["open sun", 4.4, 0.95]].map(([n, x, k]) => <group key={n as string} position={[x as number, 0, 0]}>{n === "shade" && <><Piece d={["c", -0.5, 1.1, -0.6, 0.18, 2.2, 0.18, "#8A6243"]} /><Piece d={["s", 0, 2.75, -0.3, 1.8, 0.9, 1.4, "#5CB86B"]} /></>}<Piece d={["r", 0, 1.15, 0, 0.5, 1.7, 0.12, "#FFFFFF"]} /><Piece d={["s", 0, 0.5, 0.08, 0.24, 0.24, 0.14, "#E2483D"]} /><Swell up p={[0, 0.55, 0.09]} by={() => 0.2 + Math.sin(t() * 3.14) * (k as number) * 0.75}><Piece d={["b", 0, 0.6, 0, 0.09, 1.2, 0.05, "#E2483D"]} /></Swell><Tag text={n as string} p={[0, 0.12, 0.3]} h={0.25} /></group>)}
    </>
  ),
});
