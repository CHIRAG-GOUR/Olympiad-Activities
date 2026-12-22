"use client";

import React from "react";
import { Hand, Scissors } from "lucide-react";
import { Bush } from "../../ieo_g6_seta-play/props3D";
import { LetterField, wordsAt } from "../world/blocks";
import { Meter, Push, type WorldTheme } from "../world/Frame";
import { Glide, Live, Swell, span, worldOf } from "../world/make";
import { Outdoors } from "../world/outdoors";
import { type V3 } from "../world/parts";
import { Plant } from "../world/plants";
import { Basket, Piece, Tag, Thing, heap, ring, type Solid } from "../world/things";

/** Class 2 "SOF NSO 2023 Questions": a village farm with a red barn. */
const FARM: WorldTheme = {
  place: "The village farm",
  bg: "#FDEEE6",
  air: "#BFE3F7",
  panel: "#FFFFFF",
  line: "#F0CDBB",
  ink: "#3B1F17",
  muted: "#6E4A3E",
  accent: "#A32B1E",
  onAccent: "#FFFFFF",
};
const icon = "h-5 w-5";

function Place({ children, fov, aspect }: { children: React.ReactNode; fov: number; aspect: number }) {
  return (
    <Outdoors fov={fov} aspect={aspect} sky={["#6FBCEB", "#EAF7FE"]} grass="#C9B06A" hills={["#8DBF6A", "#A7CC7A", "#7FB565"]} trees={false}>
      {/* Ploughed rows run to the hills. */}
      {Array.from({ length: 9 }, (_, i) => (
        <Piece key={i} d={["b", (i - 4) * 2.3, 0.01, -8, 1, 0.12, 9, i % 2 ? "#7FB24B" : "#94C45C"]} />
      ))}
      <group position={[-7, 0, -6]}>
        <Piece d={["b", 0, 1.1, 0, 3, 2.2, 2.2, "#C0392B"]} />
        <Piece d={["b", -0.8, 2.6, 0, 1.95, 0.12, 2.5, "#7A241B", 0, 0, 0.62]} />
        <Piece d={["b", 0.8, 2.6, 0, 1.95, 0.12, 2.5, "#8A2D22", 0, 0, -0.62]} />
        <Piece d={["b", 0, 0.75, 1.12, 1.2, 1.5, 0.05, "#FFFFFF"]} />
        <Piece d={["b", 0, 0.75, 1.15, 1, 1.32, 0.05, "#A32B1E"]} />
      </group>
      {[[6.6, 1.1], [8, 0.9], [7.3, 0.7]].map(([x, r], i) => (
        <Piece key={x} d={["c", x, r / 2 + (i === 2 ? 0.95 : 0), -5.6, r, 1.3, r, "#E8C35A", 1.5708]} />
      ))}
      {[-9.4, 9.6].map((x) => <Bush key={x} p={[x, 0, -5]} s={2} />)}
      {children}
    </Outdoors>
  );
}
const station = worldOf(FARM, { position: [0, 2.9, 10.6], target: [0, 1.2, 0], aspect: 2.7 }, Place);
const FOUR = [-3.7, -1.25, 1.25, 3.7];

/** A long wooden table with its top at `y`. */
export function Trestle({ w = 9.6, y = 0.52, d = 1.7, z = 0.1, top = "#D9A05F" }: { w?: number; y?: number; d?: number; z?: number; top?: string }) {
  return (
    <>
      <Piece d={["b", 0, y - 0.07, z, w, 0.14, d, top]} />
      {[-1, 1].map((s) => <Piece key={s} d={["b", (s * (w - 0.6)) / 2, (y - 0.14) / 2, z, 0.2, y - 0.14, d * 0.8, "#A66F3F"]} />)}
    </>
  );
}

/* ── 1: cut the harvest ───────────────────────────────────────── */

const half = (skin: string, flesh: string, w: number, h: number, more: Solid[]): Solid[] => [["s", 0, h / 2, 0, w, h, 0.34, skin], ["s", 0, h / 2, 0.05, w * 0.88, h * 0.88, 0.3, flesh], ...more];
const seed = (x: number, y: number, c = "#6B3A20", s = 0.09): Solid => ["s", x, y, 0.2, s, s * 1.5, 0.05, c];
const HALVES: Record<string, Solid[]> = {
  Potato: half("#C49A62", "#F6E7B4", 1.05, 0.72, [["s", -0.5, 0.5, 0.05, 0.12, 0.12, 0.12, "#8C6A3E"], ["k", -0.58, 0.68, 0.05, 0.12, 0.3, 0.12, "#B9D36A", 0, 0, 0.5], ["s", 0.42, 0.62, 0.05, 0.12, 0.12, 0.12, "#8C6A3E"], ["k", 0.48, 0.8, 0.05, 0.12, 0.3, 0.12, "#B9D36A", 0, 0, -0.4]]),
  Turnip: half("#B0407E", "#FFFFFF", 0.86, 0.72, [["k", 0, -0.12, 0, 0.2, 0.5, 0.2, "#F3E3EA", 3.1416], ...[-0.16, 0.14].map((x): Solid => ["c", x, -0.08, 0, 0.02, 0.34, 0.02, "#E9D3DD", 0, 0, x * 5]), ["k", 0, 0.9, 0, 0.16, 0.5, 0.16, "#5DB457"]]),
  Tomato: half("#E03A2B", "#F58A76", 0.8, 0.72, [seed(-0.2, 0.3, "#FBE7A8"), seed(-0.2, 0.48, "#FBE7A8"), seed(0.2, 0.3, "#FBE7A8"), seed(0.2, 0.48, "#FBE7A8"), seed(0, 0.2, "#FBE7A8")]),
  Cherry: half("#B91C3B", "#F2879A", 0.72, 0.68, [["s", 0, 0.34, 0.16, 0.26, 0.28, 0.12, "#C99C5A"], ["c", 0.06, 0.92, 0, 0.03, 0.6, 0.03, "#6BA640", 0, 0, -0.15]]),
  Apple: half("#D62F2A", "#FFF6D8", 0.86, 0.76, [seed(-0.08, 0.38), seed(0.08, 0.38), ["c", 0, 0.8, 0, 0.04, 0.2, 0.04, "#7A4E2B"]]),
  Broccoli: [["c", 0, 0.28, 0, 0.3, 0.56, 0.3, "#CBE59C"], ["s", 0, 0.68, 0, 1, 0.6, 0.34, "#3F8F3F"], ...Array.from({ length: 22 }, (_, i): Solid => ["s", Math.cos(i * 2.4) * Math.sqrt(i / 22) * 0.42, 0.7 + Math.sin(i * 2.4) * Math.sqrt(i / 22) * 0.24, 0.18, 0.09, 0.09, 0.07, i % 4 ? "#7CC25E" : "#F6D21F"])],
  Cardamom: half("#8DB35A", "#DDEBB8", 0.98, 0.54, [seed(-0.24, 0.27, "#33241C", 0.13), seed(-0.08, 0.27, "#33241C", 0.13), seed(0.08, 0.27, "#33241C", 0.13), seed(0.24, 0.27, "#33241C", 0.13)]),
  Ginger: half("#C99C5A", "#F3DC8E", 1.1, 0.6, [["k", 0.4, 0.66, 0.05, 0.14, 0.3, 0.12, "#9CCB4E"], ["k", -0.36, 0.66, 0.05, 0.14, 0.32, 0.12, "#9CCB4E"], ...[-0.24, 0, 0.24].map((x): Solid => ["b", x, 0.3, 0.2, 0.015, 0.42, 0.01, "#D9BA66"])]),
};
export const Station1 = station<{ at: Record<string, string> }>(1, {
  title: "Cut the harvest",
  goal: "Put a crop on the chopping block to see inside. Seeds, buds or thin roots? Then fill boxes P and Q of the chart.",
  start: { at: {} },
  view: { position: [0, 3.1, 11.2], target: [0, 1.45, 0] },
  ui: ({ world, patch }) => {
    const on = Object.keys(world.at).find((k) => world.at[k] === "block");
    return {
      scene: (
        <>
          {/* The classification chart. */}
          <Tag text="Parts of a plant that we eat" p={[2.9, 3.05, -0.6]} h={0.36} />
          <Piece d={["b", 2.9, 2.72, -0.62, 3.3, 0.05, 0.05, "#5B4636"]} />
          {[["P", "Root", 1.3], ["Q", "Flower", 4.5]].map(([k, n, x]) => (
            <group key={k} position={[x as number, 0, 0]}>
              <Piece d={["b", 0, 2.55, -0.62, 0.05, 0.36, 0.05, "#5B4636"]} />
              <Tag text={n as string} p={[0, 2.25, -0.6]} h={0.36} bg="#FFE08A" />
              <Basket p={[0, 0.55, 0]} w={1.9} d={1.1} name={`${k}`} />
              <Piece d={["b", 0, 0.26, 0, 1.6, 0.52, 0.9, "#A66F3F"]} />
            </group>
          ))}
          <Piece d={["c", -1.3, 0.3, 0.3, 1.9, 0.6, 1.5, "#B87A45"]} />
          {on && <Glide key={on} p={[-1.3, 0.64, 0]}><Thing solids={HALVES[on]} scale={1.4} /></Glide>}
          <Tag text="Chopping block" p={[-1.3, 0.28, 1.1]} h={0.26} />
          <Piece d={["b", -4.4, 0.4, -0.3, 3.9, 0.8, 0.7, "#D9A05F"]} />
        </>
      ),
      carry: {
        items: Object.keys(HALVES).map((n, i) => ({ id: n, name: n, home: (i < 4 ? [-5.7 + i * 0.92, 0.82, -0.2] : [-5.1 + (i - 4) * 0.92, 0.02, 1.3]) as V3, node: <><Thing name={n} scale={0.9} /><Tag text={n} p={[0, 0.05, 0.42]} h={0.2} /></> })),
        spots: [
          { id: "block", name: "Chopping block", at: [-2.15, 0.62, 0.75], one: true, hit: [1.9, 1.8, 1.2] },
          { id: "P", name: "Box P (root)", at: [1.3, 0.64, 0.1], cols: 2, gap: 0.8, hit: [1.9, 1.6, 1] },
          { id: "Q", name: "Box Q (flower)", at: [4.5, 0.64, 0.1], cols: 2, gap: 0.8, hit: [1.9, 1.6, 1] },
        ],
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
    };
  },
});

/* ── 2: try every part in the mill ────────────────────────────── */

type Part = "leaves" | "stem" | "seeds";
const MILL: Record<string, { plant: string; want: string; makes: Part; push: boolean }> = {
  Coffee: { plant: "Coffee", want: "a cup of coffee", makes: "seeds", push: true },
  Sugar: { plant: "Sugarcane", want: "sugar", makes: "stem", push: true },
  Henna: { plant: "Henna", want: "henna for hands", makes: "leaves", push: true },
};
const BITS: Record<Part, (c: string) => Solid[]> = {
  leaves: () => heap(9, 0.34, (x, y, z, i) => ["s", x, y + 0.05, z, 0.34, 0.04, 0.17, i % 2 ? "#4E9C48" : "#5DAE45", 0, i, 0]),
  stem: (c) => [0, 1, 2].map((i): Solid => ["c", 0, 0.1 + i * 0.12, (i % 2) * 0.12, 0.12, 0.9, 0.12, c, 0, 0, 1.5708]),
  seeds: () => heap(12, 0.32, (x, y, z, i) => ["s", x, y, z, 0.17, 0.11, 0.13, i % 2 ? "#9C6B3A" : "#B98650", 0, i, 0]),
};
export const Station2 = station<{ v: Record<string, 0 | 1>; job: string; part: Part; push: number }>(2, {
  title: "Which part does the job?",
  goal: "Choose what to make, pick a part of the plant and run the mill. Push the plants to feel their stems. Then mark each statement.",
  start: { v: {}, job: "Coffee", part: "leaves", push: 0 },
  judged: true,
  time: { end: 1, rate: 0.35, start: "Run the mill", label: (t) => `${Math.round(t * 100)}%` },
  ui: ({ world, ro, patch, clock }) => {
    const job = MILL[world.job];
    const good = job.makes === world.part;
    const u = () => clock.t;
    const go = (p: Partial<typeof world>) => { clock.set(0); patch(p); };
    return {
      scene: (
        <>
          <Trestle />
          <Plant key={job.plant} name={job.plant} p={[-3.8, 0.52, 0]} scale={1.25} push={world.push} />
          <Tag text={`${world.job} plant`} p={[-3.8, 0.45, 1]} />
          <group position={[-1.5, 0.52, 0.2]}>
            <Piece d={["c", 0, 0.04, 0, 1.3, 0.08, 1, "#F2D9A8"]} />
            <Live move={(g) => g.scale.setScalar(Math.max(0.01, 1 - u() * 1.3))}><Thing solids={BITS[world.part](world.job === "Sugar" ? "#9C5B73" : "#8A5A34")} p={[0, 0.08, 0]} /></Live>
            <Tag text={world.part} p={[0, -0.07, 0.82]} />
          </group>
          {/* Stone mill. */}
          <group position={[0.7, 0.52, 0.1]}>
            <Piece d={["c", 0, 0.22, 0, 1.5, 0.44, 1.5, "#A3A9AE"]} />
            <Live p={[0, 0.6, 0]} move={(g) => { g.rotation.y = -u() * 18; }}>
              <Piece d={["c", 0, 0, 0, 1.35, 0.3, 1.35, "#8A9096"]} />
              <Piece d={["c", 0.48, 0.32, 0, 0.1, 0.4, 0.1, "#8A5A34"]} />
            </Live>
          </group>
          <group position={[3.2, 0.52, 0.1]} scale={1.5}>
            <Piece d={["c", 0, 0.03, 0, 1.1, 0.06, 0.9, "#FFFFFF"]} />
            <Swell by={() => span(u(), 0.5, 1)}>
              {!good && heap(16, 0.3, (x, y, z, i) => ["b", x, y, z, 0.11, 0.05, 0.09, i % 2 ? "#8C7A55" : "#7A6A48", 0, i, 0]).map((d, i) => <Piece key={i} d={d} />)}
              {good && world.job === "Coffee" && <Thing name="Cup" />}
              {good && world.job === "Sugar" && <Thing name="Sugar" />}
              {good && world.job === "Henna" && <Thing solids={[["r", 0, 0.12, 0, 0.4, 0.16, 0.44, "#E0B08A"], ...[-0.14, -0.05, 0.05, 0.14].map((x): Solid => ["h", x, 0.12, -0.34, 0.08, 0.36, 0.08, "#E0B08A", 1.5708]), ["h", 0.26, 0.12, 0.02, 0.09, 0.3, 0.09, "#E0B08A", 1.2, 0, -0.7], ["t", 0, 0.205, 0.02, 0.2, 0.025, 1, "#B4431F", 1.5708], ...ring(6, 0.05, (x, z) => ["s", x, 0.205, z + 0.02, 0.05, 0.02, 0.05, "#B4431F"])]} />}
            </Swell>
            <Tag text={`Wanted: ${job.want}`} p={[0, 0.95, 0]} h={0.2} bg="#FFE08A" />
          </group>
        </>
      ),
      controls: (
        <>
          {Object.keys(MILL).map((k) => <Push key={k} on={world.job === k} disabled={ro} onClick={() => go({ job: k })}>{k}</Push>)}
          {(["leaves", "stem", "seeds"] as const).map((k) => <Push key={k} on={world.part === k} disabled={ro} onClick={() => go({ part: k })}>Its {k}</Push>)}
          <Push disabled={ro} onClick={() => patch({ push: world.push + 1 })} icon={<Hand className={icon} />}>Push the plant</Push>
        </>
      ),
    };
  },
});

/* ── 3: where did it sit on the plant? ────────────────────────── */

export const Station3 = station<Record<string, never>>(3, {
  title: "Open what it grew in",
  goal: "Slide to open each one and see how it grows. Pulses are seeds that sit in a row inside a long pod.",
  start: {},
  time: { end: 1, rate: 0.4, start: "Open them", label: (t) => `${Math.round(t * 100)}%` },
  ui: ({ clock }) => {
    const u = () => clock.t;
    const names = ["Kidney beans", "Rice", "Black pepper", "Pistachio"];
    return {
      scene: (
        <>
          <Trestle />
          {names.map((n, i) => (
            <group key={n} position={[FOUR[i], 0.52, 0.45]}>
              <Piece d={["c", 0, 0.03, 0, 1.4, 0.06, 0.9, "#FFFFFF"]} />
              <Thing name={n} p={[0, 0.05, 0]} scale={1.15} />
              <Tag text={n} p={[0, -0.08, 0.62]} />
            </group>
          ))}
          <group position={[FOUR[0], 1.95, 0]}>
            {[0, 1, 2, 3, 4].map((i) => <Piece key={i} d={["h", -0.56 + i * 0.28, 0, 0.02, 0.2, 0.3, 0.2, "#A63636", 0, 0, 0.3]} />)}
            {[1, -1].map((s) => <Live key={s} move={(g) => { g.rotation.x = -s * u() * 1.5; g.position.y = s * u() * 0.16; }}><Piece d={["s", 0, s * 0.06, 0.05, 1.8, 0.34, 0.36, "#9CB85A"]} /></Live>)}
            <Piece d={["c", -1, 0.05, 0, 0.05, 0.4, 0.05, "#6B8A3A", 0, 0, 1.2]} />
          </group>
          <group position={[FOUR[1], 1.55, 0]}>
            <Piece d={["c", 0, 0.3, -0.05, 0.05, 1.7, 0.05, "#A9B84A"]} />
            {Array.from({ length: 9 }, (_, i) => (
              <group key={i} position={[(i % 2 ? 1 : -1) * 0.16, 0.95 - i * 0.12, 0]}>
                <Piece d={["s", 0, 0, 0, 0.09, 0.22, 0.09, "#FFFDF4", 0, 0, i % 2 ? -0.5 : 0.5]} />
                <Live move={(g) => { g.position.x = (i % 2 ? 1 : -1) * u() * 0.16; g.rotation.z = (i % 2 ? -1 : 1) * u(); }}><Piece d={["s", 0, 0, 0.02, 0.12, 0.26, 0.12, "#D9B048", 0, 0, i % 2 ? -0.5 : 0.5]} /></Live>
              </group>
            ))}
          </group>
          <group position={[FOUR[2], 1.5, 0]}>
            <Piece d={["c", 0, 0.45, 0, 0.05, 1.5, 0.05, "#6B8A3A"]} />
            {Array.from({ length: 14 }, (_, i) => {
              const a = i * 2.4;
              return (
                <Live key={i} p={[0, 0, 0]} move={(g) => { const k = 0.13 + u() * 0.16; g.position.set(Math.cos(a) * k, 1.1 - i * 0.085, Math.sin(a) * k); }}>
                  <Piece d={["s", 0, 0, 0, 0.17, 0.17, 0.17, i % 3 ? "#5DA548" : "#B4472F"]} />
                </Live>
              );
            })}
            <Piece d={["s", 0.4, 1.15, 0, 0.6, 0.3, 0.05, "#3F8F45", 0, 0, -0.5]} />
          </group>
          <group position={[FOUR[3], 1.8, 0]}>
            <Piece d={["s", 0, 0.05, 0, 0.5, 0.36, 0.32, "#9CB85A"]} />
            {[1, -1].map((s) => <Live key={s} move={(g) => { g.rotation.z = s * u() * 0.6; g.position.y = s * u() * 0.14; }}><Piece d={["s", 0, 0.05 + s * 0.05, 0.03, 0.7, 0.42, 0.42, "#E0C79A"]} /></Live>)}
            <Piece d={["c", 0.1, 0.62, 0, 0.05, 0.7, 0.05, "#7A4E2B", 0, 0, -0.2]} />
          </group>
        </>
      ),
    };
  },
});

/* ── 4: who am I? ─────────────────────────────────────────────── */

const Q4 = ["Bitter gourd", "Watermelon", "Pomegranate", "Grapes"];
const SEEDS4: Record<string, { skin: string; flesh: string; seed: string; n: number }> = {
  "Bitter gourd": { skin: "#5E9C3C", flesh: "#E9F2D0", seed: "#C98A4A", n: 7 },
  Watermelon: { skin: "#2E7D4F", flesh: "#F0503C", seed: "#22180F", n: 26 },
  Pomegranate: { skin: "#C2264B", flesh: "#FBE7C2", seed: "#D81E4A", n: 30 },
  Grapes: { skin: "#6B2D8B", flesh: "#D9B8E8", seed: "#7A5A2B", n: 2 },
};
export const Station4 = station<{ cut: boolean }>(4, {
  title: "Who am I?",
  goal: "Grow the four plants and see where each one goes. Then cut the fruits and look at the seeds. Who fits both clues?",
  start: { cut: false },
  time: { end: 1, rate: 0.3, start: "Let them grow", label: (t) => `week ${Math.round(t * 12)}` },
  ui: ({ world, ro, patch, clock }) => ({
    scene: Q4.map((n, i) => {
      const f = SEEDS4[n];
      return (
        <group key={n}>
          <Piece d={["b", FOUR[i], 0.04, -0.7, 2.2, 0.08, 1.7, "#7A5230"]} />
          <Plant name={n === "Grapes" ? "Grapevine" : n} p={[FOUR[i], 0.08, -0.8]} scale={1.25} stick={n !== "Watermelon" && n !== "Pomegranate"} grow={() => 0.12 + clock.t * 0.88} />
          <Tag text={n} p={[FOUR[i], 0.12, 1.55]} h={0.3} />
          <Glide p={[FOUR[i], 0.62, 0.95]} s={world.cut ? 1 : 0.01} rate={6}>
            <Piece d={["s", 0, 0, 0, 0.95, 0.86, 0.3, f.skin]} />
            <Piece d={["s", 0, 0, 0.05, 0.84, 0.75, 0.27, f.flesh]} />
            {Array.from({ length: f.n }, (_, k) => {
              const q = Math.sqrt((k + 0.5) / f.n) * 0.33;
              return <Piece key={k} d={["s", Math.cos(k * 2.4) * q, Math.sin(k * 2.4) * q * 0.9, 0.19, n === "Pomegranate" ? 0.1 : 0.06, 0.09, 0.05, f.seed]} />;
            })}
          </Glide>
        </group>
      );
    }),
    controls: <Push on={world.cut} disabled={ro} onClick={() => patch({ cut: !world.cut })} icon={<Scissors className={icon} />}>{world.cut ? "Put the fruits away" : "Cut the fruits"}</Push>,
  }),
});

/* ── 5: stuff a pillow ────────────────────────────────────────── */

const Q5: Record<string, { plant: string; stuff: string; sink: number; c: string }> = {
  "Jute plant": { plant: "Jute", stuff: "Jute", sink: 0.1, c: "#C8A465" },
  "Cotton plant": { plant: "Cotton", stuff: "Cotton", sink: 0.42, c: "#FFFFFF" },
  "Coconut plant": { plant: "Palm", stuff: "Coir", sink: 0.08, c: "#8A5A2B" },
  "Money plant": { plant: "Money plant", stuff: "", sink: 0, c: "#8CCB4E" },
};
const LEAFHEAP: Solid[] = heap(7, 0.28, (x, y, z, i) => ["s", x, y + 0.04, z, 0.34, 0.04, 0.24, "#8CCB4E", 0, i, 0.1]);
export const Station5 = station<{ push: number; at: Record<string, string> }>(5, {
  title: "Stuff Saloni's pillow",
  goal: "Push the four plants to feel their stems. Then carry what each one gives into the pillow and see how soft it is.",
  start: { push: 0, at: {} },
  ui: ({ world, ro, patch }) => {
    const on = Object.keys(world.at)[0];
    const sink = on ? Q5[on].sink : 0;
    return {
      scene: (
        <>
          {Object.entries(Q5).map(([n, q], i) => {
            const x = [-4.7, -3, -1.3, 0.4][i];
            return (
              <group key={n}>
                <Piece d={["c", x, 0.04, -0.9, 1.5, 0.08, 1.3, "#7A5230"]} />
                <Plant name={q.plant} p={[x, 0.08, -0.9]} push={world.push} scale={n === "Coconut plant" ? 1.05 : 1.15} stick={n === "Money plant"} />
                <Tag text={n} p={[x, 0.08, 1.75]} h={0.23} />
              </group>
            );
          })}
          {/* The bed and pillow; the ball shows how far a head sinks in. */}
          <group position={[3.7, 0, 0.3]}>
            <Piece d={["b", 0, 0.3, 0, 3, 0.4, 1.6, "#B87A45"]} />
            <Piece d={["r", 0, 0.58, 0, 2.9, 0.22, 1.5, "#FFFFFF"]} />
            <Piece d={["b", 1.45, 0.85, 0, 0.12, 1.3, 1.6, "#8A5A34"]} />
            <Live p={[0.45, 0.7, 0]} move={(g, _, dt) => { const k = Math.min(1, dt * 5); g.scale.y += ((on ? 1 - sink * 0.6 : 0.35) - g.scale.y) * k; }}>
              <Piece d={["s", 0, 0.28, 0, 1.5, 0.6, 1.2, "#7FB8EA"]} />
              {on && <Piece d={["s", -0.74, 0.28, 0, 0.3, 0.3, 0.5, Q5[on].c]} />}
            </Live>
            <Live p={[0.45, 2.3, 0]} move={(g, _, dt) => { const y = on ? 1.32 - sink : 2.2; g.position.y += (y - g.position.y) * Math.min(1, dt * 4); }}>
              <Piece d={["s", 0, 0.2, 0, 0.6, 0.62, 0.6, "#E0B08A"]} /><Piece d={["d", 0, 0.26, -0.02, 0.66, 0.62, 0.66, "#33211A"]} />
              {[-0.1, 0.1].map((x) => <Piece key={x} d={["s", x, 0.2, 0.29, 0.06, on ? 0.02 : 0.07, 0.03, "#22180F"]} />)}
            </Live>
          </group>
        </>
      ),
      readout: on ? <Meter label="The head sinks in" value={sink > 0.3 ? "deep and soft" : sink ? "only a little, it is scratchy" : "not at all, just leaves"} /> : null,
      carry: {
        items: Object.entries(Q5).map(([n, q], i) => ({ id: n, name: `From the ${n.toLowerCase()}`, home: [[-4.7, -3, -1.3, 0.4][i], 0.05, 1.15] as V3, node: q.stuff ? <Thing name={q.stuff} scale={0.9} /> : <Thing solids={LEAFHEAP} /> })),
        spots: [{ id: "pillow", name: "Into the pillow", at: [2.8, 0.7, 0.95], one: true, hit: [2.6, 1.6, 1.2] }],
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
      controls: <Push disabled={ro} onClick={() => patch({ push: world.push + 1 })} icon={<Hand className={icon} />}>Push all four plants</Push>,
    };
  },
});

/* ── 6: grind the chilli plant ────────────────────────────────── */

const POWDER: Record<string, string> = { Root: "#CDB68A", Flower: "#F3EBC6", Leaf: "#6E8F45", Fruit: "#C62822" };
const PIECES6: Record<string, Solid[]> = {
  Root: [-0.3, -0.1, 0.12, 0.3].map((a): Solid => ["c", a, 0.2, 0, 0.05, 0.7, 0.05, "#D9C08F", 0, 0, a * 2.4]),
  Flower: ring(5, 0.14, (x, z) => ["s", x, 0.12, z, 0.22, 0.07, 0.22, "#FFFFFF"]).concat([["s", 0, 0.16, 0, 0.12, 0.1, 0.12, "#F6D21F"]]),
  Leaf: [["s", -0.1, 0.1, 0, 0.6, 0.05, 0.3, "#4E9C48", 0, 0.3, 0], ["s", 0.1, 0.16, 0.1, 0.56, 0.05, 0.28, "#5DAE45", 0, -0.5, 0]],
};
export const Station6 = station<{ part: string }>(6, {
  title: "Grind the chilli plant",
  goal: "Pick a part of the chilli plant and grind it. Compare your powder with the chilli powder in the jar.",
  start: { part: "" },
  time: { end: 1, rate: 0.45, start: "Turn the grinder", label: (t) => `${Math.round(t * 100)}%` },
  ui: ({ world, ro, patch, clock }) => {
    const pick = (p: string) => { clock.set(0); patch({ part: p }); };
    const u = () => clock.t;
    return {
      scene: (
        <>
          <Trestle />
          {/* The chilli plant, roots and all, in a glass pot. */}
          <group position={[-3.5, 0.52, 0]}>
            <Piece d={["c", 0, 0.32, 0, 1.2, 0.64, 1.2, "#8A6242"]} /><Piece d={["g", 0, 0.36, 0, 1.3, 0.74, 1.3, "#DCEFFB"]} />
            {[-0.6, -0.2, 0.2, 0.6].map((a) => <Piece key={a} d={["c", Math.sin(a) * 0.3, 0.42, 0.56, 0.04, 0.5, 0.04, "#E9D3A6", 0, 0, a]} />)}
            <Piece d={["c", 0, 1.25, 0, 0.1, 1.3, 0.1, "#6BAA48"]} />
            {[[0.5, 1.2], [-0.5, 1.4], [0.45, 1.75], [-0.35, 1.9]].map(([x, y]) => <Piece key={y} d={["s", x, y, 0, 0.8, 0.09, 0.4, "#4E9C48", 0, 0, x > 0 ? 0.35 : -0.35]} />)}
            {[[0.35, 1.0], [-0.3, 1.1], [0.2, 1.5]].map(([x, y]) => <Piece key={y} d={["h", x, y - 0.12, 0.25, 0.13, 0.55, 0.13, "#D3231A", 0, 0, x * 0.5]} />)}
            {[[-0.12, 1.95], [0.25, 2]].map(([x, y]) => <group key={x} position={[x, y, 0.15]} rotation={[0.9, 0, 0]}><Thing solids={PIECES6.Flower} scale={0.8} /></group>)}
          </group>
          <Tag text="Chilli plant" p={[-3.5, 0.45, 1]} />
          {/* Grinder */}
          <group position={[-0.6, 0.52, 0.1]}>
            <Piece d={["b", 0, 0.35, 0, 1.1, 0.7, 0.9, "#8A5A34"]} />
            <Piece d={["k", 0, 1.05, 0, 1.2, 0.7, 1.2, "#C9CFD6", 3.1416]} />
            <Live p={[0.62, 0.8, 0.2]} move={(g) => { g.rotation.x = u() * 30; }}><Piece d={["b", 0.05, 0.2, 0, 0.08, 0.5, 0.08, "#5B6470"]} /><Piece d={["s", 0.16, 0.42, 0, 0.18, 0.18, 0.18, "#A32B1E"]} /></Live>
            {world.part && <Live p={[0, 1.45, 0.1]} move={(g) => { g.position.y = 1.45 - u() * 0.7; g.scale.setScalar(Math.max(0.01, 1 - u() * 1.2)); }}><Thing solids={PIECES6[world.part]} name={world.part === "Fruit" ? "Chilli" : undefined} scale={1.1} /></Live>}
          </group>
          {[["Your powder", 1.8, world.part ? POWDER[world.part] : ""], ["Chilli powder", 3.9, "#C62822"]].map(([n, x, c], i) => (
            <group key={n as string} position={[x as number, 0.52, 0.2]}>
              <Piece d={["c", 0, 0.1, 0, 1.2, 0.2, 1, "#C97B4A"]} />
              {c && <Swell by={() => (i ? 1 : u())}><Piece d={["k", 0, 0.36, 0, 1, 0.4, 0.84, c as string]} /></Swell>}
              <Tag text={n as string} p={[0, -0.08, 0.78]} />
            </group>
          ))}
          <group position={[3, 1.75, -1.2]}>
            <Piece d={["r", 0, 0.75, 0, 3.6, 0.9, 0.08, "#FFFFFF"]} />
            <Thing solids={BITS.stem("#9C5B73")} p={[-1.1, 0.5, 0.2]} scale={0.8} /><Tag text="Sugar comes from the stem" p={[0.4, 0.75, 0.06]} h={0.2} />
            {[-1.3, 1.3].map((x) => <Piece key={x} d={["c", x, -0.7, -0.05, 0.08, 2.1, 0.08, "#8A5A34"]} />)}
          </group>
        </>
      ),
      controls: ["Root", "Flower", "Leaf", "Fruit"].map((p) => <Push key={p} on={world.part === p} disabled={ro} onClick={() => pick(p)}>Pick the {p.toLowerCase()}</Push>),
    };
  },
});

/* ── 7: words in the field ────────────────────────────────────── */

const GRID7 = ["FTSJVA", "BECLZP", "AACCMY", "KKOBUF", "QOCRSG", "XUODTD", "EWNSAL", "HEUIRM", "NTTGDH"];
const PLANT7: Record<string, Solid[]> = {
  TEAK: [["c", 0, 0.5, 0, 0.26, 1, 0.26, "#8A5A34"], ["s", 0, 1.15, 0, 0.8, 0.7, 0.8, "#4DA050"]],
  SAL: [["c", 0, 0.55, 0, 0.24, 1.1, 0.24, "#7A4E2B"], ["s", 0, 1.25, 0, 0.6, 0.85, 0.6, "#5CA84C"]],
  COCONUT: [["s", 0, 0.26, 0, 0.5, 0.48, 0.48, "#7A4E2B"], ["d", 0.4, 0.05, 0.2, 0.44, 0.44, 0.44, "#7A4E2B", 3.14], ["c", 0.4, 0.06, 0.2, 0.36, 0.02, 0.36, "#FFFFFF"]],
  MUSTARD: [["c", 0, 0.35, 0, 0.05, 0.7, 0.05, "#6BA640"], ...ring(5, 0.12, (x, z): Solid => ["s", x, 0.75, z, 0.14, 0.1, 0.14, "#F6C915"]), ...heap(12, 0.24, (x, y, z): Solid => ["s", x + 0.35, y - 0.03, z + 0.15, 0.07, 0.07, 0.07, "#5A3A1E"])],
};
export const Station7 = station<{ marks: string[]; at: Record<string, string> }>(7, {
  title: "Words in the field",
  goal: "Tap the first and last letter of a plant's name, going across or down. The plant pops up: put it with cooking oil or with timber.",
  start: { marks: [], at: {} },
  view: { position: [0, 2.7, 12.4], target: [0, 1.95, 0] },
  ui: ({ world, ro, patch }) => {
    const found = [...new Set(wordsAt(GRID7, world.marks))].filter((w) => PLANT7[w]);
    const at = Object.fromEntries(Object.entries(world.at).filter(([k]) => found.includes(k)));
    const n = (s: string) => Object.values(at).filter((x) => x === s).length;
    return {
      readout: <Meter label="Plants found" value={found.length} />,
      scene: (
        <>
          <Piece d={["b", -2.4, 2.02, -0.3, 3.2, 4.3, 0.16, "#8A5A34"]} />
          <LetterField rows={GRID7} marks={world.marks} onMarks={(marks) => patch({ marks })} p={[-2.4, 2.05, 0]} size={0.43} disabled={ro} />
          <Basket p={[1.5, 0, 0.3]} w={2.3} d={1.2} name={`Cooking oil: ${n("oil")}`} c="#E0B54A" />
          <Basket p={[4.3, 0, 0.3]} w={2.3} d={1.2} name={`Timber: ${n("timber")}`} c="#A66F3F" />
          <Piece d={["b", 2.9, 2.1, -0.6, 5, 0.12, 0.9, "#B87A45"]} />
          {[0.6, 5.2].map((x) => <Piece key={x} d={["b", x, 1.05, -0.6, 0.14, 2.1, 0.6, "#8A5A34"]} />)}
        </>
      ),
      carry: {
        items: found.map((w, i) => ({ id: w, name: w, home: [1.1 + i * 1.2, 2.17, -0.5] as V3, node: <><Thing solids={PLANT7[w]} scale={0.85} /><Tag text={w} p={[0, 0.02, 0.4]} h={0.22} /></> })),
        spots: [
          { id: "oil", name: "Cooking oil", at: [1.5, 0.1, 0.2], cols: 3, gap: 0.72, row: [0, 0.3, -0.2], hit: [2.3, 1.6, 1.2] },
          { id: "timber", name: "Timber", at: [4.3, 0.1, 0.2], cols: 3, gap: 0.72, row: [0, 0.3, -0.2], hit: [2.3, 1.6, 1.2] },
        ],
        at,
        onPlace: (next) => patch({ at: next }),
      },
      controls: <Push disabled={ro || !world.marks.length} onClick={() => patch({ marks: world.marks.slice(0, -1) })}>Drop the last word</Push>,
    };
  },
});

/* ── 8: above and below the soil ──────────────────────────────── */

export const Station8 = station<{ cut: boolean }>(8, {
  title: "Above and below the soil",
  goal: "Let both plants grow and see which part swells up. Then cut both open and look for seeds.",
  start: { cut: false },
  time: { end: 1, rate: 0.22, start: "Let them grow", label: (t) => `week ${Math.round(t * 10)}` },
  ui: ({ world, ro, patch, clock }) => {
    const u = () => clock.t;
    return {
      scene: (
        <>
          <Piece d={["b", 0, 0.5, -0.6, 9, 1, 0.7, "#7A5230"]} /><Piece d={["b", 0, 1.02, -0.6, 9, 0.06, 0.74, "#8DBF5A"]} />
          <Piece d={["b", 0, 0.03, 0, 9.2, 0.06, 2, "#C9A06A"]} />
          {/* Muskmelon: a flower on the vine turns into the fruit. */}
          <group position={[-2.4, 1.05, -0.1]}>
            <Piece d={["c", 0, 0.06, 0, 0.06, 3, 0.06, "#7DBB5A", 0, 0, 1.5708]} />
            {[-1.2, -0.7, -0.2, 0.9, 1.35].map((x, i) => <Swell key={x} p={[x, 0.08, 0]} by={() => span(u(), i * 0.08, 0.35 + i * 0.08)}><Piece d={["s", 0, 0.24, 0, 0.56, 0.5, 0.06, "#6CB05A", 0.3, i, 0]} /></Swell>)}
            <Live p={[0.35, 0.1, 0.25]} move={(g) => g.scale.setScalar(Math.max(0.01, span(u(), 0.1, 0.3) * (1 - span(u(), 0.45, 0.7))))}>{ring(5, 0.16, (x, z) => ["s", x, z + 0.2, 0, 0.22, 0.22, 0.08, "#F6D21F"]).map((d, i) => <Piece key={i} d={d} />)}</Live>
            <Swell p={[0.35, 0, 0.3]} by={() => (world.cut ? 0.001 : span(u(), 0.4, 1))}><Thing name="Muskmelon" scale={1.6} /></Swell>
            {world.cut && <group position={[0.35, 0.5, 0.45]} scale={0.95}><Piece d={["s", 0, 0, 0, 1.05, 0.95, 0.3, "#E3B566"]} /><Piece d={["s", 0, 0, 0.05, 0.92, 0.82, 0.27, "#F7A65A"]} />{Array.from({ length: 16 }, (_, i) => <Piece key={i} d={["s", Math.cos(i * 0.39) * 0.2, Math.sin(i * 0.39) * 0.17, 0.2, 0.06, 0.1, 0.04, "#FFF3D6", 0, 0, i * 0.39 + 1.57]} />)}</group>}
          </group>
          {/* Turnip: the part under the soil swells. */}
          <group position={[2.5, 0, -0.2]}>
            <Swell p={[0, 1.04, 0]} by={() => span(u(), 0, 0.6)}><Plant name="Turnip" scale={1.6} /></Swell>
            <Swell p={[0, 0.98, 0.1]} by={() => 0.15 + 0.85 * span(u(), 0.25, 1)}>
              {world.cut ? <><Piece d={["s", 0, -0.32, 0.1, 0.86, 0.7, 0.4, "#B0407E"]} /><Piece d={["s", 0, -0.32, 0.16, 0.76, 0.6, 0.36, "#FFFFFF"]} /></> : <><Piece d={["s", 0, -0.32, 0.1, 0.86, 0.7, 0.6, "#FAF1F5"]} /><Piece d={["d", 0, -0.3, 0.1, 0.88, 0.68, 0.62, "#B0407E"]} /></>}
              <Piece d={["k", 0, -0.72, 0.1, 0.2, 0.36, 0.2, "#F3E3EA", 3.1416]} />
              {[-0.3, 0.3].map((a) => <Piece key={a} d={["c", a, -0.72, 0.15, 0.02, 0.4, 0.02, "#F3E3EA", 0, 0, a * 3]} />)}
            </Swell>
          </group>
          <Tag text="Muskmelon" p={[-2.4, 0.12, 1.05]} h={0.3} /><Tag text="Turnip" p={[2.5, 0.12, 1.05]} h={0.3} />
        </>
      ),
      controls: <Push on={world.cut} disabled={ro} onClick={() => { if (!world.cut) clock.set(1); patch({ cut: !world.cut }); }} icon={<Scissors className={icon} />}>{world.cut ? "Close them" : "Cut both open"}</Push>,
    };
  },
});

/* ── 9: count the seeds ───────────────────────────────────────── */

const Q9: [string, number, string, string][] = [["Orange", 7, "#F58A1F", "#FFC46B"], ["Pear", 6, "#C6CF4A", "#FFFBE6"], ["Watermelon", 34, "#2E7D4F", "#F0503C"], ["Apple", 5, "#D62F2A", "#FFF6D8"]];
export const Station9 = station<{ cut: string[]; out: boolean }>(9, {
  title: "Count the seeds",
  goal: "Cut each fruit, then shake the seeds out on the trays and count them. Which fruit is not like the others?",
  start: { cut: [], out: false },
  ui: ({ world, ro, patch }) => ({
    scene: (
      <>
        <Trestle d={2.3} z={0.4} />
        {Q9.map(([n, count, skin, flesh], i) => {
          const open = world.cut.includes(n);
          const big = n === "Watermelon" ? 1.5 : 1.15;
          return (
            <group key={n} position={[FOUR[i], 0.52, 0]}>
              {!open && <Thing name={n} p={[0, 0, -0.2]} scale={n === "Watermelon" ? 1.75 : 1.8} />}
              {open && <><Piece d={["s", 0, big / 2, -0.2, big, big * 0.92, 0.34, skin]} /><Piece d={["s", 0, big / 2, -0.14, big * 0.88, big * 0.8, 0.3, flesh]} /></>}
              <Piece d={["b", 0, 0.03, 0.95, 2, 0.06, 0.9, "#FFFFFF"]} />
              {open && Array.from({ length: count }, (_, k) => {
                const q = Math.sqrt((k + 0.5) / count) * big * 0.3;
                const inside: V3 = [Math.cos(k * 2.4) * q, big / 2 + Math.sin(k * 2.4) * q, 0.04];
                const tray: V3 = [-0.8 + (k % 9) * 0.2, 0.09, 0.65 + Math.floor(k / 9) * 0.2];
                return <Glide key={k} p={world.out ? tray : inside} rate={4 + (k % 5)}><Piece d={["s", 0, 0, 0, 0.09, world.out ? 0.06 : 0.12, 0.09, n === "Orange" ? "#F4E3B2" : "#3A2418"]} /></Glide>;
              })}
              <Tag text={n} p={[0, -0.07, 1.58]} h={0.28} />
            </group>
          );
        })}
      </>
    ),
    controls: (
      <>
        {Q9.map(([n]) => <Push key={n} on={world.cut.includes(n)} disabled={ro || world.cut.includes(n)} onClick={() => patch({ cut: [...world.cut, n] })} icon={<Scissors className={icon} />}>Cut the {n.toLowerCase()}</Push>)}
        <Push on={world.out} disabled={ro || !world.cut.length} onClick={() => patch({ out: !world.out })}>{world.out ? "Put the seeds back" : "Shake the seeds out"}</Push>
      </>
    ),
  }),
});

/* ── 10: three farm machines ──────────────────────────────────── */

export const Station10 = station<{ v: Record<string, 0 | 1> }>(10, {
  title: "Three farm machines",
  goal: "Run the machines and see what comes out of each plant. Then mark every match.",
  start: { v: {} },
  judged: true,
  time: { end: 1, rate: 0.2, start: "Run them", label: (t) => `${Math.round(t * 100)}%` },
  ui: ({ clock }) => {
    const u = () => clock.t;
    return {
      scene: (
        <>
          {/* Bamboo is chopped, boiled to pulp and rolled flat. */}
          <group position={[-3.7, 0, 0]}>
            <Plant name="Bamboo" p={[-1.2, 0, -0.6]} scale={0.95} />
            <Piece d={["c", 0.1, 0.5, 0, 1.1, 1, 1.1, "#8A939C"]} /><Live p={[0.1, 1.01, 0]} move={(g, t) => { g.rotation.y = t * u() * 2; }}><Piece d={["c", 0, 0, 0, 1, 0.02, 1, "#EDE6CF"]} />{ring(5, 0.3, (x, z) => ["s", x, 0.03, z, 0.2, 0.05, 0.12, "#D9CDA6"]).map((d, i) => <Piece key={i} d={d} />)}</Live>
            {[0, 1, 2].map((i) => <Live key={i} p={[0, 0, 0]} move={(g) => { const k = span(u(), i * 0.15, 0.35 + i * 0.15); g.position.set(-0.8 + k * 0.9, 1.7 - k * 0.7, 0); g.scale.setScalar(Math.max(0.01, 1 - k)); }}><Piece d={["c", 0, 0, 0, 0.16, 0.6, 0.16, "#7FAE3C", 0, 0, 0.6]} /></Live>)}
            <Live p={[1.05, 0.4, 0.2]} move={(g) => g.scale.set(Math.max(0.01, span(u(), 0.5, 1)), 1, 1)}><Piece d={["b", 0.45, 0, 0, 0.9, 0.03, 0.8, "#FFFFFF"]} /></Live>
            <Piece d={["c", 1.02, 0.42, 0.2, 0.24, 1, 0.24, "#5B6470", 1.5708]} />
            <Tag text="A. Bamboo" p={[0, 0.16, 1.05]} h={0.28} />
          </group>
          {/* Mustard seeds under the oil press. */}
          <group position={[0.2, 0, 0]}>
            <Plant name="Mustard" p={[-1.1, 0, -0.5]} scale={1.3} />
            <Piece d={["b", 0.3, 0.55, 0, 1.3, 0.14, 1, "#8A5A34"]} />{[-0.25, 0.85].map((x) => <Piece key={x} d={["b", x, 1.1, -0.2, 0.14, 2.2, 0.2, "#8A5A34"]} />)}<Piece d={["b", 0.3, 2.15, -0.2, 1.4, 0.18, 0.3, "#A66F3F"]} />
            {heap(18, 0.3, (x, y, z) => ["s", x + 0.3, 0.6 + y, z, 0.1, 0.1, 0.1, "#5A3A1E"]).map((d, i) => <Piece key={i} d={d} />)}
            <Live p={[0.3, 1.8, 0]} move={(g) => { g.position.y = 1.75 - u() * 0.75; }}><Piece d={["c", 0, 0, 0, 0.8, 0.2, 0.8, "#5B6470"]} /><Piece d={["c", 0, 0.45, 0, 0.12, 0.9, 0.12, "#5B6470"]} /></Live>
            <Live p={[0.3, 0.45, 0.4]} move={(g, t) => { g.position.y = 0.46 - (t % 0.5) * 0.4; g.visible = u() > 0.25 && u() < 0.99; }}><Piece d={["s", 0, 0, 0, 0.07, 0.12, 0.07, "#E9B72B"]} /></Live>
            <Swell p={[0.3, 0.02, 0.4]} up by={() => span(u(), 0.3, 1)}><Piece d={["c", 0, 0.13, 0, 0.62, 0.26, 0.62, "#E9B72B"]} /></Swell><Piece d={["g", 0.3, 0.17, 0.4, 0.68, 0.34, 0.68, "#DCEFFB"]} />
            <Tag text="B. Mustard" p={[0, 0.16, 1.05]} h={0.28} />
          </group>
          {/* A cut on the acacia trunk. */}
          <group position={[3.9, 0, 0]}>
            <Plant name="Acacia" p={[0, 0, -0.4]} scale={1.25} />
            <Piece d={["c", 0, 0.75, -0.2, 0.62, 1.5, 0.62, "#7A4E2B"]} /><Piece d={["b", 0, 1.05, 0.11, 0.4, 0.06, 0.04, "#E8C08A", 0, 0, -0.4]} />
            {[[0.05, 0.98], [0.14, 0.76], [-0.02, 0.6]].map(([x, y], i) => <Swell key={y} p={[x, y, 0.14]} by={() => span(u(), 0.15 + i * 0.2, 0.55 + i * 0.2)}><Piece d={["s", 0, 0, 0, 0.2, 0.26, 0.16, "#E7A93A"]} /></Swell>)}
            <Swell p={[0.85, 0, 0.4]} by={() => span(u(), 0.7, 1)}><Thing name="Gum" /></Swell>
            <Tag text="C. Acacia" p={[0, 0.16, 1.05]} h={0.28} />
          </group>
        </>
      ),
    };
  },
});
