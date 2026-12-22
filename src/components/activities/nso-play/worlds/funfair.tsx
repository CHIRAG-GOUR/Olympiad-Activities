"use client";

import React from "react";
import type { ChopCfg, GridCfg } from "../types";
import { ChopWall, LetterField, wordsAt } from "../world/blocks";
import { Meter, Push } from "../world/Frame";
import { Glide, Live, type StationSpec } from "../world/make";
import { Runner } from "../world/outdoors";
import { press, type V3 } from "../world/parts";
import { Piece, Tag, Thing, type Solid } from "../world/things";
import type { World } from "./places";

/** The funfair rides that belong to one kind of puzzle each. */
type Spec = StationSpec<never>;
const make = <W,>(s: StationSpec<W>) => s as unknown as Spec;

/* ── the week wheel ── */

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const slotAngle = (k: number) => ((167 - 51.43 * k) * Math.PI) / 180;
const HUB: V3 = [0, 2.05, 0];
const R = 1.62;
const days = (): Spec => make<{ turn: number }>({
  title: "The week wheel",
  goal: "The signs stay still and the days ride round. Turn the wheel until the sign in the question points to the right day.",
  start: { turn: 3 },
  view: { position: [0, 3.1, 13], target: [0, 1.95, 0], aspect: 2.7 },
  ui: ({ world, ro, patch }) => ({
    scene: (
      <>
        {[-0.7, 0.7].map((s) => <Piece key={s} d={["b", s, 1, -0.5, 0.18, 2.3, 0.18, "#5B6B7A", 0, 0, s * -0.55]} />)}
        <Wheel turn={world.turn} />
        {["Day before yesterday", "Yesterday", "Today", "Tomorrow"].map((n, k) => {
          const a = slotAngle(k), x = [-4.6, -3.3, 2.9, 4.1][k], y = [2.45, 3.75, 3.75, 2.45][k];
          return <group key={n}><Tag text={n} p={[x, y, 0.2]} h={0.36} bg="#B3195A" fg="#FFFFFF" /><Piece d={["k", HUB[0] + Math.cos(a) * (R + 0.75), HUB[1] + Math.sin(a) * (R + 0.45) + 0.1, 0.1, 0.24, 0.36, 0.1, "#B3195A", 0, 0, a + 1.5708]} /></group>;
        })}
      </>
    ),
    controls: <><Push disabled={ro} onClick={() => patch({ turn: world.turn - 1 })}>Turn back one day</Push><Push disabled={ro} onClick={() => patch({ turn: world.turn + 1 })}>Turn on one day</Push></>,
  }),
});
function Wheel({ turn }: { turn: number }) {
  const now = React.useRef(turn);
  return (
    <>
      <Live move={(g, _, dt) => { now.current += (turn - now.current) * Math.min(1, dt * 4); g.rotation.z = (now.current * 51.43 * Math.PI) / 180; }} p={HUB}>
        <Piece d={["t", 0, 0, -0.2, R * 2, 0.09, 1, "#E0356F"]} /><Piece d={["c", 0, 0, -0.1, 0.4, 0.3, 0.4, "#FFD25A", 1.5708]} />
        {DAYS.map((d, i) => <Piece key={d} d={["b", Math.cos(slotAngle(i)) * R / 2, Math.sin(slotAngle(i)) * R / 2, -0.2, R, 0.06, 0.06, "#FFD25A", 0, 0, slotAngle(i)]} />)}
      </Live>
      {DAYS.map((d, i) => (
        <Live key={d} move={(g) => { const a = slotAngle(i - now.current); g.position.set(HUB[0] + Math.cos(a) * R, HUB[1] + Math.sin(a) * R, 0); }}>
          <Piece d={["r", 0, -0.12, 0, 1.12, 0.5, 0.4, ["#E4572E", "#2E86AB", "#3A9D5D", "#8E5EA2", "#D98E04", "#D1437F", "#4A6FA5"][i]]} />
          <Tag text={d} p={[0, -0.12, 0.22]} h={0.24} />
        </Live>
      ))}
    </>
  );
}

/* ── the queue ── */

const KIDS: [string, string][] = [["Anu", "#E4572E"], ["Tina", "#8E5EA2"], ["John", "#2E86AB"], ["Ravi", "#3A9D5D"]];
const queue = (): Spec => make<{ at: Record<string, string> }>({
  title: "The queue for the ride", goal: "Carry the four children into the queue so that every clue in the question is true. Read the clues again when you think you are done.", start: { at: {} },
  ui: ({ world, patch }) => ({
    scene: (
      <>
        <Piece d={["b", 1.8, 0.03, 0, 6.4, 0.06, 1.3, "#F6D9E4"]} /><Piece d={["b", 5, 1.3, -0.4, 0.2, 2.6, 0.2, "#B3195A"]} /><Piece d={["b", 5, 1.2, 0.2, 0.1, 0.12, 1.2, "#FFD25A"]} /><Tag text="gate" p={[4.8, 2.7, 0]} h={0.36} />
        {["Back", "3rd", "2nd", "Front"].map((n, i) => <group key={n}><Piece d={["c", -0.6 + i * 1.5, 0.08, 0, 1, 0.05, 0.9, "#FFFFFF"]} /><Tag text={n} p={[-0.6 + i * 1.5, 0.1, 0.95]} h={0.28} /></group>)}
      </>
    ),
    carry: {
      items: KIDS.map(([n, c], i) => ({ id: n, name: n, home: [-5 + i * 1.05, 0, 0.5 + (i % 2) * 0.5] as V3, node: <group scale={1.1}><Runner x={() => 0} shirt={c} /><Tag text={n} p={[0, 1.95, 0]} h={0.3} bg={c} fg="#FFFFFF" /></group> })),
      spots: ["Back", "3rd", "2nd", "Front"].map((n, i) => ({ id: n, name: n, at: [-0.6 + i * 1.5, 0.1, 0] as V3, one: true, hit: [1.4, 2.4, 1.3] as V3 })),
      at: world.at, onPlace: (at) => patch({ at }),
    },
  }),
});

/* ── the castle ── */

type Shape = [id: string, x: number, y: number, w: number, h: number, c: string];
export const CASTLE: Shape[] = [
  ["tl", 12, 87, 146, 145, "#DDE3EA"], ["mid", 158, 110, 102, 122, "#EEF1F5"], ["tr", 260, 87, 146, 145, "#DDE3EA"], ["door", 185, 173, 48, 59, "#F07A22"],
  ...[18, 73, 128, 263, 318, 373].map((x, i): Shape => [`b${i + 1}`, x, 58, 27, 29, "#A65F3A"]),
];
const box = ([, x, y, w, h]: Shape) => ({ x: ((x + w / 2 - 210) / 420) * 7.2, y: 0.1 + ((234 - y - h / 2) / 240) * 4, w: (w / 420) * 7.2, h: (h / 240) * 4 });
const squares = (): Spec => make<{ i: number; got: string[] }>({
  title: "Measure the castle", goal: "Tap a shape to lay the square frame over it. If all four sides fit, count it. Check every shape, big and small.", start: { i: 0, got: [] },
  view: { target: [0, 1.75, 0] },
  ui: ({ world, ro, patch }) => {
    const s = CASTLE[world.i], b = box(s), side = Math.max(b.w, b.h), on = world.got.includes(s[0]);
    return {
      scene: (
        <>
          {CASTLE.map((c, i) => { const q = box(c), n = world.got.indexOf(c[0]); return (
            <Glide key={c[0]} p={[q.x, q.y, (i > 2 ? 0.25 : 0) + (n >= 0 ? 0.25 : 0)]} {...press(() => patch({ i }), ro)}>
              <Piece d={["b", 0, 0, 0, q.w - 0.03, q.h - 0.03, 0.24, n >= 0 ? "#7EC4E8" : c[5]]} />{n >= 0 && <Tag text={`${n + 1}`} p={[0, i < 3 ? -q.h * 0.3 : 0, 0.14]} h={Math.min(0.36, q.h * 0.7)} />}
            </Glide>
          ); })}
          {[[52, 95], [113, 155], [366, 95], [303, 155]].map(([x, y]) => <Piece key={`${x}`} d={["k", ((x - 210) / 420) * 7.2, 0.1 + ((234 - y - 12) / 240) * 4, 0.2, 0.55, 0.42, 0.1, "#F5D90A"]} />)}
          <Piece d={["b", ((57 - 210) / 420) * 7.2, 3.55, 0, 0.05, 1.1, 0.05, "#5B6B7A"]} /><Piece d={["k", ((72 - 210) / 420) * 7.2, 3.8, 0, 0.6, 0.6, 0.06, "#E11D2E", 0, 0, -1.5708]} />
          {/* The measuring frame is always a true square, as wide as the longer side. */}
          <Glide p={[b.x, b.y, 0.75]} s={side} rate={7}>{([[0, 0.5, 1.06, 0.05], [0, -0.5, 1.06, 0.05], [0.5, 0, 0.05, 1.06], [-0.5, 0, 0.05, 1.06]] as const).map(([x, y, w, h], k) => <Piece key={k} d={["b", x, y, 0, w, h, 0.05, "#B3195A"]} />)}</Glide>
        </>
      ),
      readout: <Meter label="You have counted" value={world.got.length} />,
      controls: <><Push disabled={ro} onClick={() => patch({ i: (world.i + 1) % CASTLE.length })}>Next shape</Push><Push on={on} disabled={ro} onClick={() => patch({ got: on ? world.got.filter((x) => x !== s[0]) : [...world.got, s[0]] })}>{on ? "Do not count it" : "Count this one"}</Push></>,
    };
  },
});

/* ── the big fan ── */

const wind = (): Spec => make<Record<string, never>>({
  title: "Turn on the big fan", goal: "Start with still air, then turn the fan up slowly. What does each thing do without wind, and with it?", start: {},
  time: { end: 1, rate: 0.25, start: "Turn the fan up", label: (t) => (t < 0.05 ? "still air" : t < 0.5 ? "breeze" : "strong wind") },
  ui: ({ clock }) => {
    const w = () => clock.t;
    return {
      scene: (
        <>
          <Piece d={["b", -5, 0.8, 0, 0.16, 1.6, 0.16, "#5B6B7A"]} /><Piece d={["t", -4.95, 1.9, 0, 1.6, 0.1, 1, "#5B6B7A", 0, 1.5708]} />
          <Spin p={[-4.9, 1.9, 0]} axis="x" speed={() => w() * 16}>{[0, 1, 2].map((k) => <Piece key={k} d={["b", 0, Math.cos(k * 2.094) * 0.36, Math.sin(k * 2.094) * 0.36, 0.05, 0.7, 0.3, "#2E86AB", k * 2.094]} />)}</Spin>
          {Array.from({ length: 9 }, (_, i) => <Live key={i} move={(g, t) => { g.visible = w() > 0.08; g.position.set(-4.4 + ((t * (1 + w() * 4) + i * 1.3) % 9.6), 0.7 + (i % 5) * 0.6, 0.7); }}><Piece d={["b", 0, 0, 0, 0.7, 0.025, 0.02, "#FFFFFF"]} /></Live>)}
          <Live move={(g, t) => { g.position.set(-2.1, 0.45 + w() * 2.1 + Math.sin(t * 2) * 0.12 * w(), 0); g.rotation.z = -1.3 + w() * 1.1; }}><Piece d={["b", 0, 0, 0, 0.8, 0.8, 0.05, "#E4572E", 0, 0, 0.785]} />{[1, 2, 3].map((k) => <Piece key={k} d={["b", -0.1 * k, -0.45 - k * 0.22, 0, 0.18, 0.08, 0.04, "#FFD25A", 0, 0, k]} />)}</Live><Tag text="kite" p={[-2.1, 0.1, 0.9]} h={0.3} />
          <Piece d={["b", 1.1, 0.06, 0, 3.4, 0.14, 1.5, "#58B7DB"]} /><Live move={(g, t) => { g.position.set(-0.1 + w() * 2.3, 0.28 + Math.sin(t * 2.2) * 0.04, 0); }}><Piece d={["d", 0, 0.2, 0, 1.2, 0.8, 0.5, "#8A5A34", 3.1416]} /><Piece d={["c", 0, 0.95, 0, 0.05, 1.5, 0.05, "#5B4636"]} /><Piece d={["k", 0.24, 1, 0, 0.75, 1.2, 0.05, "#FFFFFF"]} /></Live><Tag text="sailing boat" p={[1.1, 0.1, 0.9]} h={0.3} />
          <Piece d={["k", 4.3, 1, 0, 1.3, 2.6, 1.3, "#F7E7C2"]} /><Spin p={[4.3, 2, 0.5]} axis="z" speed={() => w() * 6}>{[0, 1, 2, 3].map((k) => <Piece key={k} d={["b", Math.cos(k * 1.571) * 0.6, Math.sin(k * 1.571) * 0.6, 0, 1.1, 0.26, 0.05, "#B3195A", 0, 0, k * 1.571]} />)}</Spin><Tag text="windmill" p={[4.3, 0.1, 0.9]} h={0.3} />
        </>
      ),
    };
  },
});
function Spin({ p, axis, speed, children }: { p: V3; axis: "x" | "z"; speed: () => number; children: React.ReactNode }) {
  return <Live p={p} move={(g, _, dt) => { g.rotation[axis] += speed() * dt; }}>{children}</Live>;
}

/* ── the sign and the road ── */

const CAR: Solid[] = [["r", 0, 0.36, 0, 1.35, 0.34, 0.7, "#2E6BD6"], ["r", -0.05, 0.64, 0, 0.75, 0.32, 0.6, "#9CC4F5"], ...[-0.42, 0.42].map((x): Solid => ["c", x, 0.17, 0.32, 0.34, 0.14, 0.34, "#1D2733", 1.5708]), ["s", 0.66, 0.38, 0.2, 0.1, 0.12, 0.14, "#FFE08A"]];
const sign = (): Spec => make<{ tip: number; wet: boolean }>({
  title: "Copy the road sign", goal: "Tip the road until it looks like the picture on the sign. Let the car go and feel what the driver must be ready for.", start: { tip: 0, wet: false },
  time: { end: 1, rate: 0.35, start: "Let the car go", label: (t) => (t <= 0 ? "ready" : t >= 1 ? "stopped" : "rolling") },
  ui: ({ world, ro, patch, clock }) => ({
    scene: (
      <>
        <Piece d={["c", -4.2, 0.8, 0, 0.12, 1.7, 0.12, "#7B8794"]} />
        <group position={[-4.2, 2.35, 0.1]}><Piece d={["k", 0, 0, -0.06, 2.2, 1.9, 0.06, "#E11D2E"]} /><Piece d={["k", 0, -0.06, 0, 1.55, 1.35, 0.06, "#FFFFFF"]} /><Piece d={["b", 0.02, -0.52, 0.06, 0.95, 0.22, 0.03, "#1D2733", 0, 0, -0.3]} /><Piece d={["b", 0.02, -0.22, 0.06, 0.42, 0.13, 0.03, "#1D2733", 0, 0, -0.3]} /><Piece d={["b", 0.03, -0.11, 0.06, 0.2, 0.1, 0.03, "#1D2733", 0, 0, -0.3]} /></group>
        <Glide p={[1.4, 1.1, 0]} r={[0, 0, world.tip * -0.14]} rate={4}>
          <Piece d={["b", 0, 0, 0, 7, 0.16, 1.5, world.wet ? "#5E7F99" : "#5B6470"]} />{Array.from({ length: 8 }, (_, i) => <Piece key={i} d={["b", -3 + i * 0.86, 0.09, 0, 0.45, 0.02, 0.07, "#FFFFFF"]} />)}
          <Live move={(g, s) => { const t = clock.t, go = world.tip * t * t * Math.min(3, 1.4 + Math.abs(world.tip) * 0.6); g.position.set(Math.max(-2.8, Math.min(2.8, go - (world.tip < 0 ? -1 : world.tip ? 1 : 0) * 1.2)), 0.08, world.wet && t > 0 && t < 1 && world.tip ? Math.sin(s * 7) * 0.3 : 0); g.rotation.y = world.wet && t > 0 && t < 1 && world.tip ? Math.sin(s * 5) * 0.5 : 0; }}><Thing solids={CAR} /></Live>
        </Glide>
        <Piece d={["k", 1.4, 0.5, 0, 1.2, 1, 1.2, "#C9A877"]} />
      </>
    ),
    controls: (
      <>
        <Push disabled={ro || world.tip <= -3} onClick={() => { clock.set(0); patch({ tip: world.tip - 1 }); }}>Tip it to the left</Push>
        <Push disabled={ro || world.tip >= 3} onClick={() => { clock.set(0); patch({ tip: world.tip + 1 }); }}>Tip it to the right</Push>
        <Push on={world.wet} disabled={ro} onClick={() => { clock.set(0); patch({ wet: !world.wet }); }}>{world.wet ? "Dry the road" : "Wet the road"}</Push>
      </>
    ),
  }),
});

/* ── word walls ── */

const chop = (c: ChopCfg): Spec => make<{ rail: number[] }>({
  title: "Knock the word blocks down", goal: "Tap the numbered blocks that an option names. They line up on the rail and join into a word. Does the word fit its meaning?", start: { rail: [] },
  ui: ({ world, ro, patch }) => ({
    scene: <group scale={1.02} position={[0, -0.2, 0]}><Piece d={["b", 0, 1.95, -0.35, 5.2, 2.8, 0.2, "#F6D9E4"]} /><ChopWall boxes={c.boxes} rail={world.rail} onRail={(rail) => patch({ rail })} disabled={ro} p={[0, 1.95, 0]} railAt={[0, -1.6, 1]} /></group>,
    controls: <Push disabled={ro || !world.rail.length} onClick={() => patch({ rail: [] })}>Clear the rail</Push>,
    readout: world.rail.length ? <Meter label="Your word" value={world.rail.map((i) => c.boxes[i]).join("")} /> : null,
  }),
});
const grid = (c: GridCfg, w: World): Spec => make<{ marks: string[] }>({
  title: "Words in the light wall", goal: "Tap the first and last letter of a word, going across or down. Which meaning in the options has no word on the wall?", start: { marks: [] },
  ui: ({ world, ro, patch }) => {
    const words = wordsAt(c.rows, world.marks);
    return {
      scene: <><Piece d={["r", -1.2, 1.72, -0.25, 4, 3.75, 0.2, w.theme.accent]} /><LetterField rows={c.rows} marks={world.marks} onMarks={(marks) => patch({ marks })} p={[-1.2, 1.62, 0]} size={0.36} disabled={ro} />{words.map((x, i) => <Tag key={i} text={x} p={[3.1, 3 - i * 0.55, 0.2]} h={0.42} />)}</>,
      readout: <Meter label="Words lifted" value={world.marks.length} />,
      controls: <Push disabled={ro || !world.marks.length} onClick={() => patch({ marks: world.marks.slice(0, -1) })}>Drop the last word</Push>,
    };
  },
});

export const FAIR: Record<string, (c: never, w: World) => Spec> = { days, queue, squares, wind, sign, chop, grid };
