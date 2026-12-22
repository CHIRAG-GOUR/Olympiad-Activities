"use client";

import React from "react";
import { Block } from "../world/blocks";
import { Meter, Push } from "../world/Frame";
import { Glide, type StationSpec } from "../world/make";
import { press, type V3 } from "../world/parts";
import { Piece, Tag } from "../world/things";
import type { World } from "./places";

/** The Logical Reasoning sheet: one puzzle toy per question. */
type Spec = StationSpec<never>;
const make = <W,>(s: StationSpec<W>) => s as unknown as Spec;
const flip = (xs: number[], i: number) => (xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i]);

/* 1 · knock the symbols out of the row */
const ROW = "S#A1P@R!4TU$KO5©LN*H8".split("");
const symbols = (): Spec => make<{ gone: number[] }>({
  title: "Knock out the symbols", goal: "Tap a block to knock it off the shelf, and tap it again to put it back. Knock off every symbol, then count what is left.", start: { gone: [] },
  ui: ({ world, ro, patch }) => ({
    scene: (
      <>
        {[2.3, 1.05].map((y) => <Piece key={y} d={["r", 0, y - 0.42, 0, 10.6, 0.14, 1, "#B07BE0"]} />)}
        {ROW.map((ch, i) => {
          const off = world.gone.includes(i), top = i < 11, x = ((top ? i : i - 11) - (top ? 5 : 4.5)) * 0.92;
          return (
            <Glide key={i} p={off ? [x, 0.25, 1.4] : [x, top ? 2.3 : 1.05, 0]} r={off ? [0.3, 0, (i % 2 ? 1 : -1) * 0.5] : [0, 0, 0]} rate={7}>
              <group {...press(() => patch({ gone: flip(world.gone, i) }), ro)}><Block text={ch} size={0.74} c={["#E4572E", "#2E86AB", "#3A9D5D", "#8E5EA2", "#D98E04"][i % 5]} /></group>
            </Glide>
          );
        })}
      </>
    ),
    readout: <Meter label="Blocks still on the shelves" value={ROW.length - world.gone.length} />,
    controls: <Push disabled={ro || !world.gone.length} onClick={() => patch({ gone: [] })}>Put them all back</Push>,
  }),
});

/* 2 · Neha's March */
const FIRST = 2; // 1 March 20XX is a Tuesday in the printed calendar.
const MARKS = ["", "On leave", "Office closed"] as const;
const calendar = (w: World): Spec => make<{ m: Record<string, number> }>({
  title: "Neha's March", goal: "Tap a day once to mark it as leave, twice to mark the office closed, and a third time to clear it. The counter shows the days left over.", start: { m: {} },
  view: { target: [0, 1.55, 0] },
  ui: ({ world, ro, patch }) => {
    const free = Array.from({ length: 31 }, (_, i) => i + 1).filter((d) => !world.m[d]).length;
    return {
      scene: (
        <>
          <Piece d={["r", 0, 1.6, -0.2, 7.9, 3.9, 0.14, w.theme.accent]} /><Piece d={["r", 0, 1.6, -0.12, 7.7, 3.7, 0.1, "#FFFFFF"]} />
          <Tag text="MARCH 20XX" p={[0, 3.25, 0]} h={0.34} bg={w.theme.accent} fg="#FFFFFF" />
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => <Tag key={d} text={d} p={[(i - 3) * 1.05, 2.8, 0]} h={0.26} bg="#EDE4F7" />)}
          {Array.from({ length: 31 }, (_, k) => {
            const d = k + 1, c = (k + FIRST) % 7, r = Math.floor((k + FIRST) / 7), s = world.m[d] ?? 0;
            return (
              <Glide key={d} p={[(c - 3) * 1.05, 2.3 - r * 0.52, s ? 0.15 : 0]} rate={8}>
                <group {...press(() => patch({ m: { ...world.m, [d]: (s + 1) % 3 } }), ro)}>
                  <Piece d={["r", 0, 0, 0, 0.95, 0.5, 0.18, ["#F7F2FC", "#F6A04D", "#9AA6B2"][s]]} /><Tag text={`${d}`} p={[0, 0, 0.1]} h={0.3} bg={s ? "#FFFFFF" : "#F7F2FC"} />
                </group>
              </Glide>
            );
          })}
          {[1, 2].map((s) => <group key={s} position={[4.6, 2.6 - s * 0.6, 0]}><Piece d={["r", -0.75, 0, 0, 0.35, 0.3, 0.1, ["", "#F6A04D", "#9AA6B2"][s]]} /><Tag text={MARKS[s]} p={[0.25, 0, 0]} h={0.27} /></group>)}
        </>
      ),
      readout: <Meter label="Days not marked" value={free} />,
      controls: <Push disabled={ro || !Object.values(world.m).some(Boolean)} onClick={() => patch({ m: {} })}>Clear the calendar</Push>,
    };
  },
});

/* 3 · words from CHOCOLATE */
const POOL = "CHOCOLATE".split("");
const letters = (): Spec => make<{ rail: number[] }>({
  title: "Words from CHOCOLATE", goal: "Tap letters to send them to the rail and spell an option. Each block can be used only once. Tap a letter on the rail to send it back.", start: { rail: [] },
  ui: ({ world, ro, patch }) => ({
    scene: (
      <>
        <Piece d={["r", 0, 0.55, 0.6, 6.4, 0.14, 1.2, "#B9824E"]} /><Tag text="rail" p={[-3.6, 0.6, 1.2]} h={0.28} />
        {POOL.map((ch, i) => {
          const k = world.rail.indexOf(i);
          return (
            <Glide key={i} p={k < 0 ? [(i - 4) * 1.05, 2.5, -0.4] : [(k - 2) * 1.05, 1.08, 0.6]} rate={8}>
              <group {...press(() => patch({ rail: k < 0 ? [...world.rail, i] : world.rail.filter((x) => x !== i) }), ro)}><Block text={ch} size={0.85} c={["#E4572E", "#2E86AB", "#3A9D5D", "#8E5EA2", "#D98E04"][i % 5]} /></group>
            </Glide>
          );
        })}
      </>
    ),
    readout: world.rail.length ? <Meter label="On the rail" value={world.rail.map((i) => POOL[i]).join("")} /> : null,
    controls: <Push disabled={ro || !world.rail.length} onClick={() => patch({ rail: [] })}>Clear the rail</Push>,
  }),
});

/* 4 · the triangle and the mirror */
function Tri({ fx, fy }: { fx: boolean; fy: boolean }) {
  const cells: [string, number, number, boolean][] = [["P", 0, 1.23, false], ["C", 0, 0.48, true], ["2", -0.65, 0.105, false], ["6", 0.65, 0.105, false]];
  const tri = (x: number, y: number, z: number, r: number, c: string, down: boolean) => (
    <mesh position={[x, y, z]} rotation={[down ? 1.5708 : -1.5708, 0, 0]} castShadow>
      <cylinderGeometry args={[r, r, 0.1, 3]} />
      <meshStandardMaterial color={c} roughness={0.5} />
    </mesh>
  );
  return (
    <Glide s={1} p={[0, 0, 0]} r={[fy ? Math.PI : 0, 0, 0]}>
      <group scale={[fx ? -1 : 1, 1, 1]}>
        {tri(0, 0.48, -0.08, 1.5, "#C2185B", false)}
        {cells.map(([t, x, y, down]) => <group key={t}>{tri(x, y, 0, 0.6, "#FFFFFF", down)}<Tag text={t} p={[x, y + (down ? 0.06 : -0.06), 0.07]} h={0.32} bg="#FFFFFF" fg="#1D2733" /></group>)}
      </group>
    </Glide>
  );
}
const mirror = (): Spec => make<{ fx: boolean; fy: boolean }>({
  title: "A copy you can flip", goal: "The left triangle is the one in the question. Flip the copy on the right in different ways and compare it with each option. Which flip does a mirror standing at its side make?", start: { fx: false, fy: false },
  ui: ({ world, ro, patch }) => ({
    scene: (
      <>
        <Piece d={["b", -4.3, 1.5, 0, 0.12, 2.8, 1, "#C9D6E2"]} />{Array.from({ length: 9 }, (_, i) => <Piece key={i} d={["b", -4.42, 0.3 + i * 0.3, 0, 0.12, 0.04, 1, "#5B6B7A", 0, 0, 0.6]} />)}<Tag text="mirror" p={[-4.3, 0.15, 0.7]} h={0.27} />
        <group position={[-2.2, 1.05, 0]}><Tri fx={false} fy={false} /></group><Tag text="the figure" p={[-2.2, 0.25, 0.6]} h={0.28} />
        <group position={[2.4, 1.05 + (world.fy ? 0.95 : 0), 0]}><Tri fx={world.fx} fy={world.fy} /></group><Tag text="your copy" p={[2.4, 0.25, 0.6]} h={0.28} />
      </>
    ),
    controls: (
      <>
        <Push on={world.fx} disabled={ro} onClick={() => patch({ fx: !world.fx })}>Flip left to right</Push>
        <Push on={world.fy} disabled={ro} onClick={() => patch({ fy: !world.fy })}>Flip top to bottom</Push>
      </>
    ),
  }),
});

/* 5 · find the parts inside the triangle */
const A: [number, number] = [0.2, 4], B: [number, number] = [-2, 0], C: [number, number] = [2, 0];
const onLeft = (y: number): [number, number] => [B[0] + (A[0] - B[0]) * (y / 4), y];
const onRight = (y: number): [number, number] => [C[0] + (A[0] - C[0]) * (y / 4), y];
const LINES: [number, number][][] = [
  [B, A], [A, C], [B, C],
  [[0.6, 0], onRight(3.11)], [onLeft(2.2), onRight(2.2)], [onLeft(1.1), onRight(1.1)],
  [onLeft(2.2), onRight(3.11)], [B, [0.6, 1.1]], [[-0.14, 0], onRight(2.2)], [[0.6, 0], onRight(1.1)],
];
const embed = (w: World): Spec => make<{ lit: number[] }>({
  title: "Colour the lines", goal: "Tap a line to colour it, and tap it again to clear it. Colour the lines that make up an option's shape. Can you find all four in the big triangle?", start: { lit: [] },
  view: { target: [0, 1.6, 0] },
  ui: ({ world, ro, patch }) => ({
    scene: (
      <group position={[0, 0.25, 0]} scale={0.8}>
        <Piece d={["r", 0, 2, -0.2, 5.4, 4.7, 0.1, "#FFFFFF"]} />
        {LINES.map(([p, q], i) => {
          const dx = q[0] - p[0], dy = q[1] - p[1], on = world.lit.includes(i);
          return (
            <group key={i} position={[p[0], p[1], 0]} rotation={[0, 0, Math.atan2(dy, dx)]} {...press(() => patch({ lit: flip(world.lit, i) }), ro)}>
              <Piece d={["b", Math.hypot(dx, dy) / 2, 0, 0.05, Math.hypot(dx, dy), on ? 0.12 : 0.07, 0.07, on ? w.theme.accent : "#8A3A62"]} />
              <mesh position={[Math.hypot(dx, dy) / 2, 0, 0.05]}><boxGeometry args={[Math.hypot(dx, dy), 0.32, 0.1]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
            </group>
          );
        })}
      </group>
    ),
    readout: <Meter label="Lines coloured" value={world.lit.length} />,
    controls: <Push disabled={ro || !world.lit.length} onClick={() => patch({ lit: [] })}>Clear the colours</Push>,
  }),
});

export const REASON: Record<string, (w: World) => Spec> = { symbols, calendar, letters, mirror, embed };
