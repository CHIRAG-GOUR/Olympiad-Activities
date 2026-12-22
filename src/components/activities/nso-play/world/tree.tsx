"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./parts";

/**
 * A real-looking tree: a ridged trunk that flares into roots, forked limbs, and a crown of many leafy
 * clumps in three shades. Everything is worked out once from the seed, so a tree looks the same every time.
 */

const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const CLUMP = new THREE.IcosahedronGeometry(1, 1);
const UP = new THREE.Vector3(0, 1, 0);

/** A tapered stick from a to b, r0 thick at a and r1 at b. */
export function Limb({ a, b, r0, r1, c }: { a: V3; b: V3; r0: number; r1: number; c: string }) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow>
      <cylinderGeometry args={[r1, r0, d.length() * 1.06, 8]} />
      <meshStandardMaterial color={c} roughness={0.95} flatShading />
    </mesh>
  );
}

/** One leafy clump: a faceted ball, a little flattened. */
export function Clump({ p, s, c }: { p: V3; s: number; c: string }) {
  return (
    <mesh geometry={CLUMP} position={p} scale={[s, s * 0.84, s]} castShadow receiveShadow>
      <meshStandardMaterial color={c} roughness={0.8} flatShading />
    </mesh>
  );
}

/** Three greens from one: shade, middle, sunlit. */
export const shadesOf = (leaf: string) => {
  const c = new THREE.Color(leaf);
  return [c.clone().offsetHSL(0, 0.02, -0.08), c.clone(), c.clone().offsetHSL(0.02, 0.05, 0.08)].map((x) => `#${x.getHexString()}`);
};

/** The trunk: a turned profile with ridges of bark and a slight lean, wide at the foot. */
function trunkGeometry(h: number, r: number, top: number, seed: number) {
  const prof = [[1.75, 0], [1.3, 0.03], [1.08, 0.08], [1, 0.16], [0.88, 0.5], [0.72, 0.9], [0.62, 1]].map(([k, y]) => new THREE.Vector2(r * k, y * top));
  const g = new THREE.LatheGeometry(prof, 16);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k = 1 + 0.08 * Math.sin(Math.atan2(z, x) * 7 + y * 2.5 + seed);
    pos.setXYZ(i, x * k + Math.sin((y / h) * 3 + seed) * 0.03 * y, y, z * k);
  }
  g.computeVertexNormals();
  return g;
}

export interface TreeShape {
  trunk: THREE.BufferGeometry;
  limbs: { a: V3; b: V3; r0: number; r1: number }[];
  clumps: { p: V3; s: number; k: number }[];
  /** Points on the front and underside of the crown, for fruit and flowers. */
  hang: V3[];
}

/**
 * h: full height. girth: trunk thickness. wide: crown spread. flat: crown height (0.5 for a flat-topped acacia).
 */
export function treeShape(h: number, { girth = 1, wide = 1, flat = 1, seed = 1 } = {}): TreeShape {
  const r = 0.065 * h * girth;
  const top = 0.46 * h;
  const tip = top + 0.06 * h;
  const limbs: TreeShape["limbs"] = [];
  const clumps: TreeShape["clumps"] = [];
  const n = 5;
  for (let i = 0; i < n; i++) {
    const ang = seed + (i / n) * 6.283 + rnd(i, seed) * 0.7;
    const out = (0.15 + 0.08 * rnd(i, seed + 1)) * h * wide;
    const up = (0.12 + 0.09 * rnd(i, seed + 2)) * h * flat;
    const a: V3 = [0, top - 0.06 * h, 0];
    const b: V3 = [Math.cos(ang) * out, top + up, Math.sin(ang) * out * 0.85];
    limbs.push({ a, b, r0: r * 0.6, r1: r * 0.3 });
    for (let j = 0; j < 2; j++) {
      const a2 = ang + (j ? 0.75 : -0.75);
      const o2 = 0.09 * h * wide;
      const c: V3 = [b[0] + Math.cos(a2) * o2, b[1] + (0.05 + 0.05 * rnd(i * 3 + j, seed)) * h * flat, b[2] + Math.sin(a2) * o2 * 0.85];
      limbs.push({ a: b, b: c, r0: r * 0.3, r1: r * 0.12 });
      clumps.push({ p: c, s: (0.13 + 0.04 * rnd(i * 5 + j, seed)) * h, k: c[1] > tip + 0.2 * h ? 2 : (i + j) % 2 });
    }
    clumps.push({ p: [b[0] * 0.7, b[1] + 0.02 * h, b[2] * 0.7], s: 0.15 * h, k: i % 2 });
  }
  // Fill the middle and the top so no sky shows through the crown.
  clumps.push({ p: [0, top + 0.32 * h * flat, 0], s: 0.19 * h, k: 2 });
  clumps.push({ p: [0.06 * h, top + 0.22 * h * flat, 0.12 * h], s: 0.17 * h, k: 1 });
  clumps.push({ p: [-0.1 * h, top + 0.25 * h * flat, -0.1 * h], s: 0.18 * h, k: 0 });
  // Fruit hangs on the front of the lower clumps, sitting half out of the leaves.
  const hang = clumps
    .filter((c) => c.p[2] > -0.05 * h)
    .sort((x, y) => x.p[1] - y.p[1])
    .map((c, i): V3 => {
      const a = (i * 2.3) % 6.283;
      return [c.p[0] + Math.cos(a) * c.s * 0.45, c.p[1] - c.s * 0.35, c.p[2] + c.s * 0.8];
    });
  return { trunk: trunkGeometry(h, r, top, seed), limbs, clumps, hang };
}

export function Tree3D({ h = 2.5, leaf = "#4DA050", bark = "#7A4E2B", girth = 1, wide = 1, flat = 1, seed = 1, shape }: { h?: number; leaf?: string; bark?: string; girth?: number; wide?: number; flat?: number; seed?: number; shape?: TreeShape }) {
  const own = useMemo(() => shape ?? treeShape(h, { girth, wide, flat, seed }), [shape, h, girth, wide, flat, seed]);
  const greens = useMemo(() => shadesOf(leaf), [leaf]);
  const r = 0.065 * h * girth;
  return (
    <group>
      <mesh geometry={own.trunk} castShadow receiveShadow>
        <meshStandardMaterial color={bark} roughness={0.95} flatShading />
      </mesh>
      {/* Roots spreading over the ground. */}
      {[0.3, 1.5, 2.7, 3.9, 5.1].map((a) => (
        <Limb key={a} a={[Math.cos(a + seed) * r * 0.7, 0.1 * h, Math.sin(a + seed) * r * 0.7]} b={[Math.cos(a + seed) * r * 2.4, 0, Math.sin(a + seed) * r * 2.4]} r0={r * 0.42} r1={r * 0.1} c={bark} />
      ))}
      {own.limbs.map((l, i) => <Limb key={i} {...l} c={bark} />)}
      {own.clumps.map((c, i) => <Clump key={i} p={c.p} s={c.s} c={greens[c.k]} />)}
    </group>
  );
}
