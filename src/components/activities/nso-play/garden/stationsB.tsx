"use client";

import React from "react";
import { Droplets, Hand, Scissors, Shovel, Sun, Wind } from "lucide-react";
import { ChopWall } from "../world/blocks";
import { Meter, Push } from "../world/Frame";
import { Glide, Live } from "../world/make";
import { Halo, type V3 } from "../world/parts";
import { Plant } from "../world/plants";
import { Piece, Tag, Thing, heap, ring, type Solid } from "../world/things";
import { Bed, FOUR, TOP, station } from "./Garden";
import { Hoop } from "./stationsA";

const icon = "h-5 w-5";

/* ── 11: a window into the soil ───────────────────────────────── */

export const Station11 = station<{ up: boolean }>(11, {
  title: "A window into the soil",
  goal: "Look through the glass, let ten days pass, then dig both plants up. What grows out of the potato? What grows out of the carrot?",
  start: { up: false },
  view: { target: [0, 1.1, 0] },
  time: { end: 10, rate: 1.6, start: "Wait ten days", label: (t) => `day ${Math.round(t)}` },
  ui: ({ world, ro, patch, clock }) => {
    const grow = (from: number, to: number) => (g: { scale: { setScalar: (n: number) => void } }) => g.scale.setScalar(Math.max(0.001, Math.min(1, (clock.t - from) / (to - from))));
    const eye = (x: number, y: number, a: number, k: number) => (
      <Live key={k} p={[x, y, 0.3]} move={grow(1 + k, 6 + k)}>
        <Piece d={["h", Math.sin(a) * 0.16, Math.cos(a) * 0.16, 0, 0.07, 0.36, 0.07, "#E9E3B0", 0, 0, -a]} />
        <Piece d={["s", Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0, 0.14, 0.18, 0.05, "#7CBB55", 0, 0, -a]} />
        <Piece d={["s", Math.sin(a) * 0.32 + 0.07, Math.cos(a) * 0.32, 0.02, 0.12, 0.05, 0.05, "#7CBB55", 0, 0, 0.5]} />
      </Live>
    );
    return {
      scene: (
        <>
          {/* Glass tank full of soil. */}
          <Piece d={["b", 0, 0.62, -0.35, 7.6, 1.24, 0.5, "#6B4427"]} />
          {!world.up && <Piece d={["b", 0, 1.22, 0.05, 7.6, 0.06, 0.4, "#5A3820"]} />}
          <Piece d={["b", 0, 0.03, 0, 7.8, 0.06, 1.3, "#B87A45"]} />
          <mesh position={[0, 0.65, 0.62]}>
            <boxGeometry args={[7.6, 1.28, 0.04]} />
            <meshPhysicalMaterial color="#DDF3FA" transparent opacity={0.16} roughness={0.05} depthWrite={false} />
          </mesh>
          <Glide p={[-1.9, world.up ? 0.85 : 0, 0.1]} rate={3}>
            <Plant name="Potato" p={[0, 1.22, 0]} scale={1.1} />
            {/* The stem goes on under the soil and swells at its ends. */}
            <Piece d={["c", 0, 0.95, 0, 0.09, 0.6, 0.09, "#A9C27A"]} />
            <Piece d={["c", -0.42, 0.66, 0.05, 0.06, 0.9, 0.06, "#C9CFA0", 0, 0, -1]} />
            <Piece d={["c", 0.45, 0.7, 0.05, 0.06, 0.95, 0.06, "#C9CFA0", 0, 0, 1.15]} />
            {ring(6, 0.1, (x, z) => ["c", x * 1.6, 0.55, z, 0.018, 0.4, 0.018, "#E9DDBF", 0, 0, x * 3]).map((d, i) => <Piece key={i} d={d} />)}
            <Thing name="Potato" p={[-1, 0.2, 0.05]} scale={0.95} />
            <Thing name="Potato" p={[1.02, 0.28, 0.05]} scale={0.85} r={[0, 0.4, 0]} />
            {eye(-1.15, 0.55, -0.5, 0)}
            {eye(-0.85, 0.46, 0.3, 1)}
            {eye(1.15, 0.6, 0.4, 2)}
          </Glide>
          <Glide p={[2, world.up ? 0.85 : 0, 0.1]} rate={3}>
            <Plant name="Carrot" p={[0, 1.2, 0]} scale={1.2} />
            <Piece d={["k", 0, 0.68, 0.05, 0.46, 1.1, 0.46, "#F07C1F", 3.1416]} />
            {[1, 0.8, 0.6, 0.42].map((y, i) => (
              <React.Fragment key={y}>
                <Piece d={["t", 0, y + 0.02, 0.05, 0.4 - i * 0.075, 0.012, 1, "#D9620E", 1.5708]} />
                {[-1, 1].map((s) => (
                  <Live key={s} p={[s * (0.2 - i * 0.04), y - 0.06, 0.2]} move={grow(0.5 + i, 5 + i)}>
                    <Piece d={["c", s * 0.18, -0.06, 0, 0.018, 0.4, 0.018, "#F6D9B8", 0, 0, s * 1.2]} />
                  </Live>
                ))}
              </React.Fragment>
            ))}
          </Glide>
          <Tag text="Potato plant" p={[-1.9, 0.16, 0.72]} h={0.3} />
          <Tag text="Carrot plant" p={[2, 0.16, 0.72]} h={0.3} />
        </>
      ),
      controls: <Push on={world.up} disabled={ro} onClick={() => patch({ up: !world.up })} icon={<Shovel className={icon} />}>{world.up ? "Plant them again" : "Dig them up"}</Push>,
    };
  },
});

/* ── 12: how tall, how hard, how many branches? ───────────────── */

const Q12 = ["Coriander", "Tulsi", "Mustard", "Palm"];
export const Station12 = station<{ push: number; at: Record<string, string> }>(12, {
  title: "Measure, look, push",
  goal: "Carry the measuring pole from plant to plant, look at how the stems leave the ground, and push them. A shrub is short, hard and branches low down.",
  start: { push: 0, at: {} },
  ui: ({ world, ro, patch }) => ({
    scene: Q12.map((n, i) => (
      <group key={n}>
        <Bed p={[FOUR[i], 0, 0]} name={n} />
        <Plant name={n} p={[FOUR[i], TOP, 0]} push={world.push} scale={n === "Palm" ? 1.05 : 1.15} />
      </group>
    )),
    carry: {
      items: [{ id: "pole", name: "Measuring pole", home: [-5, 0.3, 0.75], node: (
        <group>
          {Array.from({ length: 6 }, (_, i) => <Piece key={i} d={["b", 0, 0.23 + i * 0.46, 0, 0.16, 0.46, 0.08, i % 2 ? "#FFFFFF" : "#D92D20"]} />)}
          {["short", "medium", "tall"].map((t, i) => <Tag key={t} text={t} p={[0.42, 0.4 + i * 0.95, 0.03]} h={0.2} />)}
        </group>
      ) }],
      spots: Q12.map((n, i) => ({ id: n, name: `Beside the ${n.toLowerCase()}`, at: [FOUR[i] - 0.72, 0.3, 0.45] as V3, hit: [1.8, 2.4, 1] as V3 })),
      at: world.at,
      onPlace: (at) => patch({ at }),
    },
    controls: <Push disabled={ro} onClick={() => patch({ push: world.push + 1 })} icon={<Hand className={icon} />}>Push all four</Push>,
  }),
});

/* ── 13: the spinning wheel ───────────────────────────────────── */

const CATERPILLAR: Solid[] = [...[0, 1, 2, 3, 4].map((i): Solid => ["s", -0.3 + i * 0.15, 0.5 + Math.sin(i * 1.4) * 0.05, 0, 0.2, 0.2, 0.2, i % 2 ? "#F4F1D8" : "#E6E0B8"]), ["s", 0, 0.3, 0, 1.2, 0.06, 0.7, "#5DA548"], ["s", 0.36, 0.56, 0.08, 0.04, 0.04, 0.04, "#22180F"]];
const SHEEP: Solid[] = [...ring(8, 0.36, (x, z) => ["s", x, 0.72, z, 0.52, 0.5, 0.46, "#FBF7EE"]), ["s", 0, 0.86, 0, 0.8, 0.6, 0.6, "#FFFFFF"], ["s", 0.66, 0.86, 0, 0.34, 0.36, 0.28, "#4A4038"], ...[-0.3, 0.3].flatMap((x) => [-0.16, 0.16].map((z): Solid => ["c", x, 0.24, z, 0.1, 0.5, 0.1, "#4A4038"]))];
const YARN: Record<string, string> = { Jute: "#C8A465", Cotton: "#FFFFFF", Silk: "#FFF1C9", Coir: "#9C6B3A", Wool: "#EFE6D2" };

export const Station13 = station<{ at: Record<string, string>; on: string }>(13, {
  title: "The spinning wheel",
  goal: "Put a ball of fibre on the wheel to spin it into thread. Look at who or what gave it. Which ones came from plants?",
  start: { at: {}, on: "" },
  ui: ({ world, patch }) => {
    const on = Object.keys(world.at)[0];
    return {
      readout: on ? <Meter label="On the wheel" value={on} /> : null,
      scene: (
        <>
          <Live p={[0.2, 1.05, 0]} move={(g, _, dt) => { if (on) g.rotation.z -= dt * 3; }}>
            <Piece d={["t", 0, 0, 0, 1.7, 0.09, 1, "#8A5A34"]} />
            {[0, 1, 2, 3].map((i) => <Piece key={i} d={["c", 0, 0, 0, 0.05, 1.7, 0.05, "#B87A45", 0, 0, (i * Math.PI) / 4]} />)}
          </Live>
          <Piece d={["b", 0.2, 0.1, 0, 2.8, 0.16, 0.7, "#A66F3F"]} />
          <Piece d={["b", 0.2, 0.55, -0.2, 0.14, 0.9, 0.14, "#8A5A34"]} />
          <Piece d={["c", 1.35, 0.42, 0, 0.2, 0.6, 0.2, "#8A5A34"]} />
          {on && (
            <>
              <Piece d={["c", 1.35, 0.46, 0, 0.44, 0.42, 0.44, YARN[on]]} />
              <Piece d={["c", 0.85, 1.1, 0.05, 0.03, 1.5, 0.03, YARN[on], 0, 0, 0.6]} />
              {/* The cloth it makes, on a line. */}
              <Glide key={`c${on}`} p={[2.6, 1.15, -0.4]}>
                <Piece d={["b", 0, 0, 0, 0.9, 1.1, 0.04, YARN[on]]} />
                {[-0.3, 0, 0.3].map((y) => <Piece key={y} d={["b", 0, y, 0.025, 0.9, 0.03, 0.01, "#C9BB9A"]} />)}
                <Piece d={["c", 0, 0.58, 0, 0.05, 1.2, 0.05, "#8A5A34", 0, 0, 1.5708]} />
              </Glide>
            </>
          )}
          <Piece d={["b", -3.7, 0.42, -0.2, 3.6, 0.84, 0.9, "#D9A05F"]} />
          {/* Who gave the fibre. */}
          <Piece d={["c", 4.6, 0.12, 0, 2, 0.24, 2, "#8FBF5A"]} />
          <group position={[4.6, 0.24, 0]}>
            {on === "Jute" && <Plant name="Jute" />}
            {on === "Cotton" && <Plant name="Cotton" scale={1.4} />}
            {on === "Coir" && <Plant name="Palm" scale={0.95} />}
            {on === "Silk" && <Thing solids={CATERPILLAR} scale={1.3} />}
            {on === "Wool" && <Thing solids={SHEEP} />}
          </group>
          <Tag text="Where it came from" p={[4.6, 0.12, 1.03]} h={0.26} />
        </>
      ),
      carry: {
        items: ["Jute", "Cotton", "Silk", "Coir", "Wool"].map((n, i) => ({ id: n, name: n, home: (i < 3 ? [-4.9 + i * 1.2, 0.86, -0.2] : [-4.3 + (i - 3) * 1.2, 0.05, 1.3]) as V3, node: <><Thing name={n} /><Tag text={n} p={[0, 0.06, 0.42]} h={0.24} /></> })),
        spots: [{ id: "wheel", name: "Spinning wheel", at: [-0.75, 0.2, 0.3], one: true, hit: [1.6, 2, 1] }],
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
    };
  },
});

/* ── 14: the chopping board ───────────────────────────────────── */

const INSIDE: Record<string, Solid[]> = {
  Garlic: [["s", 0, 0.42, 0, 0.9, 0.84, 0.3, "#F1E7DB"], ...[-0.24, 0, 0.24].map((x): Solid => ["s", x, 0.44, 0.1, 0.24, 0.6, 0.2, "#FFFDF6"]), ["b", 0, 0.08, 0.12, 0.34, 0.08, 0.12, "#C9B08A"], ...[-0.12, -0.04, 0.04, 0.12].map((x): Solid => ["c", x, -0.05, 0.1, 0.02, 0.22, 0.02, "#B89C72", 0, 0, x * 3])],
  Ginger: [["s", 0, 0.3, 0, 1.1, 0.52, 0.3, "#C99C5A"], ["s", 0, 0.3, 0.05, 0.98, 0.42, 0.26, "#F3DC8E"], ["s", 0.42, 0.52, 0, 0.3, 0.34, 0.26, "#C99C5A"], ["k", 0.44, 0.74, 0.03, 0.12, 0.22, 0.1, "#9CCB4E"], ["k", -0.36, 0.62, 0.03, 0.12, 0.24, 0.1, "#9CCB4E"], ...[-0.2, 0, 0.2].map((x): Solid => ["b", x, 0.3, 0.18, 0.015, 0.36, 0.01, "#D9BA66"])],
  "Lady's finger": [["k", -0.15, 0.14, 0.05, 0.3, 0.7, 0.3, "#5E9E3F", 0, 0, -1.5708], ["c", -0.52, 0.14, 0.05, 0.26, 0.08, 0.26, "#3F7A2C", 0, 0, 1.5708], ["c", 0.45, 0.36, 0.05, 0.62, 0.12, 0.62, "#6BAD4A", 1.4], ["c", 0.45, 0.37, 0.09, 0.5, 0.1, 0.5, "#DCEFB9", 1.4], ...Array.from({ length: 5 }, (_, i): Solid => ["s", 0.45 + Math.cos(i * 1.257) * 0.14, 0.38 + Math.sin(i * 1.257) * 0.14, 0.16, 0.1, 0.1, 0.06, "#FFFFFF"])],
  Cabbage: [["s", 0, 0.46, 0, 1, 0.92, 0.3, "#7AB653"], ...[0.86, 0.7, 0.54, 0.38].map((w, i): Solid => ["s", 0, 0.46 - i * 0.03, 0.04 + i * 0.035, w, w * 0.92, 0.28, i % 2 ? "#C9E59E" : "#F1F9DC"]), ["k", 0, 0.2, 0.2, 0.2, 0.4, 0.1, "#FFFFFF"]],
};
const Q14 = ["Garlic", "Ginger", "Lady's finger", "Cabbage"];
export const Station14 = station<{ v: Record<string, 0 | 1>; cut: string[] }>(14, {
  title: "Open them up",
  goal: "Cut each one in half and look closely. Seeds, buds, layers or thin roots? Then mark each pair.",
  start: { v: {}, cut: [] },
  judged: true,
  ui: ({ world, ro, patch }) => ({
    scene: (
      <>
        <Piece d={["b", 0, 0.45, 0.2, 10, 0.16, 1.9, "#D9A05F"]} />
        {[-4.6, 4.6].map((x) => <Piece key={x} d={["b", x, 0.2, 0.2, 0.2, 0.42, 1.6, "#A66F3F"]} />)}
        {Q14.map((n, i) => {
          const open = world.cut.includes(n);
          return (
            <group key={n} position={[FOUR[i], 0.53, 0.2]}>
              <Piece d={["r", 0, 0.05, 0.1, 2, 0.1, 1.3, "#F3DDB3"]} />
              <Tag text={n} p={[0, 0.03, 0.98]} h={0.28} />
              {open ? <Thing solids={INSIDE[n]} p={[0, 0.2, 0]} r={[-0.15, 0, 0]} scale={1.35} /> : <Thing name={n} p={[0, 0.1, 0]} scale={1.45} />}
              <Glide p={open ? [0.85, 0.16, 0.45] : [0.8, 0.9, 0.2]} r={open ? [0, 0.4, 1.5] : [0, 0, 0.3]}>
                <Piece d={["b", 0, 0.2, 0, 0.16, 0.5, 0.02, "#DCE4EA"]} />
                <Piece d={["r", 0, -0.16, 0, 0.1, 0.26, 0.06, "#8A5A34"]} />
              </Glide>
            </group>
          );
        })}
      </>
    ),
    controls: Q14.map((n) => {
      const open = world.cut.includes(n);
      return <Push key={n} on={open} disabled={ro} onClick={() => patch({ cut: open ? world.cut.filter((x) => x !== n) : [...world.cut, n] })} icon={<Scissors className={icon} />}>{open ? `Close ${n.toLowerCase()}` : `Cut ${n.toLowerCase()}`}</Push>;
    }),
  }),
});

/* ── 15: four small workshops ─────────────────────────────────── */

type W15 = { v: Record<string, 0 | 1>; shop: string; brew: "leaves" | "seeds" };
export const Station15 = station<W15>(15, {
  title: "Four small workshops",
  goal: "Open a workshop, run it and watch what goes in and what comes out. Then mark each statement.",
  start: { v: {}, shop: "i", brew: "seeds" },
  judged: true,
  time: { end: 6, rate: 1.2, start: "Run it", label: (t) => `${Math.round((t / 6) * 100)}%` },
  view: { target: [0, 1.25, 0] },
  ui: ({ world, ro, patch, clock }) => {
    const u = () => clock.t / 6;
    const s = world.shop;
    return {
      scene: (
        <>
          <Piece d={["b", 0, 0.35, 0.1, 9.6, 0.14, 1.9, "#D9A05F"]} />
          {[-4.4, 4.4].map((x) => <Piece key={x} d={["b", x, 0.14, 0.1, 0.2, 0.3, 1.6, "#A66F3F"]} />)}
          <group position={[0, 0.42, 0]}>
            {s === "i" && (
              <>
                <Plant name="Sugarcane" p={[-3.7, 0, -0.2]} scale={1.15} />
                <Live p={[-1.4, 0.95, 0]} move={(g) => { g.position.x = -2.1 + u() * 1.5; }}>
                  <Piece d={["c", 0, 0, 0, 0.16, 1.8, 0.16, "#9C5B73", 0, 0, 1.5708]} />
                  {[-0.6, 0, 0.6].map((x) => <Piece key={x} d={["c", x, 0, 0, 0.18, 0.05, 0.18, "#7A4259", 0, 0, 1.5708]} />)}
                </Live>
                {[0.72, 1.2].map((y, i) => (
                  <Live key={y} p={[0, y, 0]} move={(g) => { g.rotation.z = (i ? -1 : 1) * clock.t * 4; }}>
                    <Piece d={["c", 0, 0, 0, 0.42, 1, 0.42, "#8A939C", 1.5708]} />
                    <Piece d={["b", 0, 0.16, 0.51, 0.06, 0.08, 0.02, "#D92D20"]} />
                  </Live>
                ))}
                <Live p={[0, 0.02, 0]} move={(g) => g.scale.set(1, Math.max(0.01, u()), 1)}><Piece d={["c", 0, 0.2, 0.2, 0.84, 0.4, 0.84, "#D9C66A"]} /></Live>
                <Piece d={["g", 0, 0.24, 0.2, 0.92, 0.48, 0.92, "#DCEFFB"]} />
                <Live p={[2.8, 0, 0]} move={(g) => g.scale.setScalar(Math.max(0.01, u() * 2 - 1))}><Thing name="Sugar" scale={1.6} /></Live>
                <Tag text="cane juice" p={[0, 0.1, 0.98]} /><Tag text="boiled and dried" p={[2.8, 0.1, 0.98]} />
              </>
            )}
            {s === "ii" && (
              <>
                <Plant name="Rice" p={[-3.6, 0, -0.1]} scale={1.3} />
                <Plant name="Maize" p={[-2.5, 0, -0.4]} scale={1.05} />
                <Plant name="Pea" p={[3.8, 0, -0.1]} scale={0.95} stick />
                {/* A grain of rice under the press stays whole; a dal seed comes apart in two. */}
                {[[-0.9, "rice"], [1.4, "dal"]].map(([x, k]) => (
                  <group key={k as string} position={[x as number, 0, 0]}>
                    <Piece d={["c", 0, 0.1, 0.1, 1.4, 0.2, 1.4, "#8A939C"]} />
                    <Live p={[0, 0, 0]} move={(g) => { g.position.y = 1.25 - Math.min(1, u() * 1.6) * 0.5; }}><Piece d={["c", 0, 0.35, 0.1, 1.1, 0.16, 1.1, "#5B6470"]} /><Piece d={["c", 0, 0.8, 0.1, 0.14, 0.8, 0.14, "#5B6470"]} /></Live>
                    {k === "rice" ? <Piece d={["s", 0, 0.32, 0.3, 0.7, 0.24, 0.24, "#FFFDF4"]} /> : [-1, 1].map((d) => (
                      <Live key={d} p={[0, 0.36, 0.3]} move={(g) => { g.position.x = d * (0.02 + Math.max(0, u() * 2 - 1) * 0.28); g.rotation.z = -d * Math.max(0, u() * 2 - 1) * 0.6; }}><Piece d={["d", d * 0.02, 0, 0, 0.5, 0.36, 0.44, "#E9A72C", 0, 0, -d * 1.5708]} /></Live>
                    ))}
                    <Tag text={k as string} p={[0, 0.1, 0.85]} />
                  </group>
                ))}
              </>
            )}
            {s === "iii" && (
              <>
                <Plant name="Coffee" p={[-3.6, 0, -0.1]} scale={1.35} />
                <Piece d={["c", -1.2, 0.14, 0.1, 1.5, 0.12, 1.5, "#2B3A4A"]} />
                {heap(world.brew === "seeds" ? 14 : 8, 0.5, (x, y, z, i) => (world.brew === "seeds" ? ["s", x - 1.2, 0.26, z + 0.1, 0.2, 0.13, 0.14, "#9C6B3A", 0, i, 0] : ["s", x - 1.2, 0.26, z + 0.1, 0.42, 0.04, 0.2, "#3E8E41", 0, i, 0])).map((d, i) => <Piece key={i} d={d} />)}
                <Piece d={["c", 0.9, 0.3, 0.1, 0.7, 0.6, 0.7, "#8A5A34"]} />
                <Live p={[0.9, 0.7, 0.1]} move={(g) => { g.rotation.y = clock.t * 5; }}><Piece d={["b", 0.25, 0, 0, 0.6, 0.06, 0.08, "#5B6470"]} /><Piece d={["s", 0.52, 0.1, 0, 0.14, 0.18, 0.14, "#D92D20"]} /></Live>
                <group position={[2.9, 0, 0.1]} scale={1.9}>
                  <Piece d={["c", 0, 0.16, 0, 0.42, 0.32, 0.42, "#FFFFFF"]} />
                  <Live move={(g) => g.scale.set(1, Math.max(0.01, u()), 1)}><Piece d={["c", 0, 0.165, 0, 0.36, 0.32, 0.36, world.brew === "seeds" ? "#4A2814" : "#C9D9A0"]} /></Live>
                </group>
                {world.brew === "seeds" && <Live p={[2.9, 1, 0.1]} move={(g, t) => { g.position.y = 1 + (t % 2) * 0.35; g.visible = u() > 0.7; }}><Halo size={1.2} color="#C98A5A" power={0.7} /></Live>}
                <Tag text={`dry the ${world.brew}`} p={[-1.2, 0.1, 0.98]} /><Tag text="crush" p={[0.9, 0.12, 0.6]} /><Tag text="hot water" p={[2.9, 0.1, 0.98]} />
              </>
            )}
            {s === "iv" && (
              <>
                <Piece d={["c", -2.6, 0.95, 0, 0.7, 1.9, 0.7, "#8E4F24"]} />
                <Live p={[-2.6, 0, 0]} move={(g) => { g.rotation.y = -u() * 0.5; g.position.x = -2.6 + u() * 0.35; }}><Piece d={["b", 0.18, 0.95, 0.36, 0.6, 1.7, 0.05, "#B06D3A"]} /></Live>
                <Live p={[-1, 0, 0.3]} move={(g) => g.scale.setScalar(Math.max(0.01, u() * 2 - 1))}><Thing name="Cinnamon" scale={1.4} /></Live>
                <Plant name="Tea" p={[2.1, 0, -0.1]} scale={1.5} />
                {[[1.75, 1.75], [2.1, 1.95], [2.5, 1.7]].map(([x, y], i) => (
                  <Live key={x} p={[x, y, 0.5]} move={(g) => { const k = Math.min(1, Math.max(0, u() * 1.6 - i * 0.2)); g.position.set(x + k * (3.5 - x), y - k * (y - 0.12), 0.5); }}>
                    <Piece d={["c", 0, 0, 0, 0.07, 0.32, 0.07, "#8E3F2A"]} /><Piece d={["s", 0, 0.18, 0, 0.16, 0.16, 0.16, "#E08A7A"]} />
                  </Live>
                ))}
                <Tag text="cinnamon tree" p={[-2.6, 0.1, 0.98]} /><Tag text="clove tree: before the flower opens" p={[2.3, 0.1, 0.98]} />
              </>
            )}
          </group>
        </>
      ),
      controls: (
        <>
          {[["i", "Sugar"], ["ii", "Grains"], ["iii", "Coffee"], ["iv", "Spices"]].map(([k, n]) => <Push key={k} on={s === k} disabled={ro} onClick={() => { clock.set(0); patch({ shop: k }); }}>({k}) {n}</Push>)}
          {s === "iii" && <Push disabled={ro} onClick={() => { clock.set(0); patch({ brew: world.brew === "seeds" ? "leaves" : "seeds" }); }}>Try its {world.brew === "seeds" ? "leaves" : "seeds"}</Push>}
        </>
      ),
    };
  },
});

/* ── 16: signs for the market stall ───────────────────────────── */

const Q16 = ["Brinjal", "Rajma", "Maize", "Potato", "Broccoli"];
const SIGNS = [["i", "Flower"], ["ii", "Stem"], ["iii", "Fruit"], ["iv", "Cereal"], ["v", "Pulses"]];
export const Station16 = station<{ at: Record<string, string> }>(16, {
  title: "Signs for the stall",
  goal: "Leave the food alone for some weeks and see what each one turns into. Then hang the right sign over each basket.",
  start: { at: {} },
  time: { end: 1, rate: 0.25, start: "Leave them", label: (t) => `week ${Math.round(t * 6)}` },
  ui: ({ world, patch, clock }) => {
    const k = (from = 0.2) => (g: { scale: { setScalar: (n: number) => void } }) => g.scale.setScalar(Math.max(0.001, Math.min(1, (clock.t - from) / (0.9 - from))));
    const X = [-4.2, -2.1, 0, 2.1, 4.2];
    return {
      scene: (
        <>
          <Piece d={["b", 0, 0.42, 0, 10.6, 0.14, 1.6, "#B87A45"]} />
          <Piece d={["b", 0, 0.2, 0.7, 10.6, 0.42, 0.06, "#D9A05F"]} />
          {X.map((x, i) => <Piece key={x} d={["b", x, 2.62, -0.5, 2.1, 0.08, 1.5, i % 2 ? "#FFFFFF" : "#E4572E", 0.35]} />)}
          {[-5.2, 5.2].map((x) => <Piece key={x} d={["c", x, 1.4, -0.5, 0.1, 2.7, 0.1, "#8A5A34"]} />)}
          {Q16.map((n, i) => (
            <group key={n} position={[X[i], 0.49, 0]}>
              <Piece d={["c", 0, 0.06, 0, 1.4, 0.12, 1.2, "#E9C77A"]} />
              <Tag text={`${"PQRST"[i]}. ${n}`} p={[0, -0.02, 0.83]} h={0.28} />
              {n === "Brinjal" && (<><Thing name={n} p={[-0.2, 0.1, 0]} scale={1.3} /><Live p={[0.36, 0.12, 0.3]} move={k()}><Piece d={["s", 0, 0.22, 0, 0.5, 0.44, 0.12, "#EFE3B8"]} />{[[-0.1, 0.3], [0.08, 0.32], [0, 0.18], [-0.13, 0.15], [0.13, 0.17]].map(([x, y]) => <Piece key={`${x}`} d={["s", x, y, 0.07, 0.07, 0.05, 0.03, "#A8803A"]} />)}</Live></>)}
              {n === "Rajma" && (<><Thing name="Kidney beans" p={[0, 0.1, 0]} scale={1.2} /><Live p={[0.35, 0.3, 0.2]} move={k()}><Piece d={["h", 0, 0.3, 0, 0.14, 0.8, 0.14, "#8DB35A", 0, 0, 0.5]} />{[0, 1, 2].map((j) => <Piece key={j} d={["s", 0.13 - j * 0.13, 0.08 + j * 0.22, 0.07, 0.14, 0.18, 0.1, "#A63636"]} />)}</Live></>)}
              {n === "Maize" && (<><Thing name={n} p={[-0.15, 0.1, 0]} scale={1.25} /><Live p={[0.4, 0.12, 0.2]} move={k()}><Plant name="Grass" scale={1.3} /></Live></>)}
              {n === "Potato" && (<><Thing name={n} p={[0, 0.1, 0]} scale={1.2} /><Live p={[0.1, 0.5, 0.1]} move={k()}>{[-0.25, 0.05, 0.3].map((x) => <React.Fragment key={x}><Piece d={["h", x, 0.16, 0, 0.07, 0.4, 0.07, "#E9E3B0", 0, 0, -x]} /><Piece d={["s", x * 1.5, 0.4, 0, 0.24, 0.14, 0.1, "#7CBB55"]} /></React.Fragment>)}</Live></>)}
              {n === "Broccoli" && (<><Thing name={n} p={[0, 0.1, 0]} scale={1.35} /><Live p={[0, 0.9, 0.1]} move={k()}>{ring(7, 0.3, (x, z, j) => ["s", x, 0.05 + (j % 2) * 0.12, z, 0.17, 0.09, 0.17, "#F6D21F"]).concat([["s", 0, 0.22, 0, 0.2, 0.1, 0.2, "#F6D21F"]]).map((d, j) => <Piece key={j} d={d} />)}</Live></>)}
            </group>
          ))}
        </>
      ),
      carry: {
        items: SIGNS.map(([id, t], i) => ({ id, name: `(${id}) ${t}`, home: [X[i], 0.12, 1.75] as V3, node: <Tag text={`(${id}) ${t}`} p={[0, 0, 0]} h={0.36} bg="#FFE08A" /> })),
        spots: Q16.map((n, i) => ({ id: n, name: n, at: [X[i], 2.2, 0.45] as V3, one: true, hit: [1.9, 2.2, 1] as V3 })),
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
    };
  },
});

/* ── 17: the storm ────────────────────────────────────────────── */

const G17: Record<string, string[]> = { I: ["Grapevine", "Money plant", "Pumpkin"], II: ["Rose", "Grass", "Mint"], III: ["Neem", "Banana", "Mango"] };
export const Station17 = station<{ g: string; sticks: boolean; hoop: Record<string, string> }>(17, {
  title: "The storm test",
  goal: "Raise a storm and see which plant takes it differently. In group I, try taking the sticks away. Drop a hoop on the odd one.",
  start: { g: "I", sticks: true, hoop: {} },
  time: { end: 1, rate: 0.3, start: "Raise the storm", label: (t) => (t < 0.1 ? "calm" : t < 0.5 ? "breeze" : t < 0.85 ? "strong wind" : "storm") },
  ui: ({ world, ro, patch, clock }) => ({
    scene: (
      <>
        {G17[world.g].map((n, i) => (
          <group key={n + world.sticks}>
            <Piece d={["c", (i - 1) * 3.1, 0.03, 0, 2.4, 0.06, 1.9, "#7A5230"]} />
            <Plant name={n} p={[(i - 1) * 3.1, 0.06, 0]} wind={() => clock.t} stick={world.sticks && i < 2 && world.g === "I"} scale={["Neem", "Mango"].includes(n) ? 1.1 : 1.4} />
            <Tag text={n} p={[(i - 1) * 3.1, 0.2, 1.5]} h={0.32} />
          </group>
        ))}
        {Array.from({ length: 16 }, (_, i) => (
          <Live key={i} move={(g, t) => { const x = ((t * (2 + clock.t * 9) + i * 1.7) % 15) - 7.5; g.position.set(x, 0.4 + ((i * 0.77) % 2.6) + Math.sin(t * 3 + i) * 0.1, -0.6 + (i % 4) * 0.5); g.rotation.set(t * 2, 0, t * 3 + i); g.visible = clock.t > 0.08 + i * 0.045; }}>
            <Piece d={["s", 0, 0, 0, 0.2, 0.03, 0.1, i % 2 ? "#C98A2B" : "#8DBB4F"]} />
          </Live>
        ))}
      </>
    ),
    carry: {
      items: [{ id: "hoop", name: "Red hoop", home: [0, 0.05, 2.35], node: <Hoop /> }],
      spots: G17[world.g].map((n, i) => ({ id: `h${i}`, name: n, at: [(i - 1) * 3.1, 0.05, 0.15], hit: [2, 1.6, 1.2] })),
      at: (world.hoop[world.g] ? { hoop: world.hoop[world.g] } : {}) as Record<string, string>,
      onPlace: (at) => patch({ hoop: { ...world.hoop, [world.g]: at.hoop ?? "" } }),
    },
    controls: (
      <>
        {Object.keys(G17).map((g) => <Push key={g} on={world.g === g} disabled={ro} onClick={() => patch({ g })} icon={<Wind className={icon} />}>Group {g}</Push>)}
        {world.g === "I" && <Push disabled={ro} onClick={() => patch({ sticks: !world.sticks })}>{world.sticks ? "Take the sticks away" : "Put the sticks back"}</Push>}
      </>
    ),
  }),
});

/* ── 18: the lettered plant ───────────────────────────────────── */

type W18 = { v: Record<string, 0 | 1>; tug: number; sun: boolean };
export const Station18 = station<W18>(18, {
  title: "Blue water, bright sun",
  goal: "Pour blue water and follow it up the plant. Tug the plant, and turn on the sun. Watch what each lettered part does.",
  start: { v: {}, tug: 0, sun: false },
  view: { target: [0, 1.35, 0] },
  time: { end: 5, rate: 0.8, start: "Pour blue water", label: (t) => `${t.toFixed(1)} min` },
  ui: ({ world, ro, patch, clock }) => {
    const up = (from: number, to: number) => Math.min(1, Math.max(0, (clock.t - from) / (to - from)));
    return {
      scene: (
        <>
          <Piece d={["b", 0, 0.45, -0.5, 5.2, 0.9, 0.7, "#6B4427"]} />
          <Piece d={["b", 0, 0.03, 0, 5.4, 0.06, 1.4, "#B87A45"]} />
          <Live move={(g) => g.scale.set(1, Math.max(0.01, up(0, 1)), 1)}><Piece d={["b", 0, 0.45, -0.12, 5.1, 0.88, 0.06, "#4E5F86"]} /></Live>
          <Tugged n={world.tug}>
            {/* roots */}
            {[-0.9, -0.5, 0, 0.5, 0.9].map((a, i) => (
              <React.Fragment key={a}>
                <Piece d={["c", Math.sin(a) * 0.4, 0.95 - Math.cos(a) * 0.4, 0.05, 0.05, 0.85, 0.05, "#E9D3A6", 0, 0, a]} />
                <Live p={[0, 0.95, 0.09]} move={(g) => g.scale.setScalar(Math.max(0.01, up(0.6, 1.8)))}><Piece d={["c", Math.sin(a) * 0.4, -Math.cos(a) * 0.4, 0, 0.035, 0.85, 0.035, "#2F6FD6", 0, 0, a]} /></Live>
                {i !== 2 && <Piece d={["c", Math.sin(a) * 0.75, 0.42, 0.05, 0.025, 0.35, 0.025, "#E9D3A6", 0, 0, a * 1.6]} />}
              </React.Fragment>
            ))}
            {/* stem and its blue thread */}
            <Piece d={["c", 0, 1.75, 0.05, 0.13, 1.7, 0.13, "#6BAA48"]} />
            <Live p={[0, 0.92, 0.12]} move={(g) => g.scale.set(1, Math.max(0.01, up(1.6, 3.6)), 1)}><Piece d={["c", 0, 0.83, 0, 0.045, 1.66, 0.045, "#2F6FD6"]} /></Live>
            {/* leaves */}
            {([[1, 1.5], [-1, 1.85]] as const).map(([s, y]) => (
              <group key={s} position={[0, y, 0.05]}>
                <Piece d={["s", s * 0.62, 0.2, 0, 1.15, 0.46, 0.07, "#5DAE45", 0, 0, s * 0.32]} />
                <Live p={[0, 0, 0.05]} move={(g) => g.scale.setScalar(Math.max(0.01, up(3, 4.6)))}><Piece d={["c", s * 0.55, 0.19, 0, 0.03, 1.1, 0.03, "#2F6FD6", 0, 0, -s * 1.25]} /></Live>
                {world.sun && [0, 1, 2].map((i) => (
                  <Live key={i} p={[s * (0.4 + i * 0.25), 0.2 + i * 0.07, 0.1]} move={(g, t) => { g.scale.setScalar(0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i))); }}><Piece d={["b", 0, 0, 0, 0.11, 0.11, 0.08, "#FFFFFF"]} /></Live>
                ))}
              </group>
            ))}
            {/* flower */}
            <group position={[0, 2.7, 0.06]}>
              {ring(8, 0.24, (x, z) => ["s", x, z, 0, 0.26, 0.26, 0.09, "#F0453A"]).map((d, i) => <Piece key={i} d={d} />)}
              <Piece d={["s", 0, 0, 0.05, 0.22, 0.22, 0.12, "#F7D04B"]} />
            </group>
          </Tugged>
          <Glide p={[world.sun ? 2.9 : 6.5, 2.7, -0.6]} rate={3}><Halo size={3} color="#FFD66B" power={0.9} /><Piece d={["s", 0, 0, 0, 0.8, 0.8, 0.8, "#FFC93C"]} /></Glide>
          {([["P", 0.75, 2.75], ["Q", -0.5, 1.35], ["R", 1.15, 0.55], ["S", 1.55, 1.85]] as const).map(([l, x, y]) => <Tag key={l} text={l} p={[x, y, 0.3]} h={0.42} bg="#A84A08" fg="#FFFFFF" />)}
        </>
      ),
      controls: (
        <>
          <Push disabled={ro} onClick={() => patch({ tug: world.tug + 1 })} icon={<Hand className={icon} />}>Tug the plant</Push>
          <Push on={world.sun} disabled={ro} onClick={() => patch({ sun: !world.sun })} icon={<Sun className={icon} />}>{world.sun ? "Sun is on" : "Turn on the sun"}</Push>
        </>
      ),
      readout: <Meter label={world.sun ? "White cubes: food being made" : "Blue: water"} value={<Droplets className="inline h-4 w-4" />} />,
    };
  },
});
/** Strains upwards with each tug, but does not come out of the soil. */
function Tugged({ n, children }: { n: number; children: React.ReactNode }) {
  const t = React.useRef(9);
  const seen = React.useRef(n);
  return (
    <Live move={(g, _, dt) => {
      if (n !== seen.current) { seen.current = n; t.current = 0; }
      t.current += dt;
      const s = t.current;
      g.position.y = s < 1.2 ? Math.abs(Math.sin(s * 8)) * 0.07 : 0;
      g.rotation.z = s < 1.2 ? Math.sin(s * 14) * 0.025 : 0;
    }}>
      {children}
    </Live>
  );
}

/* ── 19: down the garden path ─────────────────────────────────── */

const Q19 = ["Mango", "Bougainvillea", "Watermelon", "Banyan", "Banana", "Gulmohar"];
export const Station19 = station<{ at: Record<string, string>; push: number }>(19, {
  title: "Down the garden path",
  goal: "Put a plant on the test stand, push it and see how it stands. Answer the two signposts, then send it to P, Q or R.",
  start: { at: {}, push: 0 },
  view: { position: [0, 3.6, 12], target: [0, 1.25, 0] },
  ui: ({ world, ro, patch }) => {
    const on = Object.keys(world.at).find((k) => world.at[k] === "stand");
    const path = (d: Solid) => <Piece key={d.join()} d={d} />;
    return {
      scene: (
        <>
          <Piece d={["b", -4.5, 0.4, -0.55, 3.6, 0.8, 0.6, "#D9A05F"]} />
          {/* The chart, laid out as a path. */}
          {path(["b", -0.4, 0.02, 0.6, 3.4, 0.03, 0.5, "#EBD3A0"])}
          {path(["b", 2.6, 0.02, 0.6, 2.8, 0.03, 0.5, "#EBD3A0"])}
          {path(["b", 0.6, 0.021, 1.35, 0.5, 0.03, 1.4, "#EBD3A0"])}
          {path(["b", 3, 0.021, 1.35, 0.5, 0.03, 1.4, "#EBD3A0"])}
          <Post x={0.6} text="Strong and woody stem?" />
          <Post x={3} text="Grows along the ground?" />
          <Tag text="Yes" p={[1, 0.12, 1.35]} h={0.24} bg="#D7F0C2" /><Tag text="No" p={[1.8, 0.16, 0.6]} h={0.24} bg="#FAD4CC" />
          <Tag text="Yes" p={[3.4, 0.12, 1.35]} h={0.24} bg="#D7F0C2" /><Tag text="No" p={[4.15, 0.16, 0.6]} h={0.24} bg="#FAD4CC" />
          {([["P", 0.6, 2.35], ["Q", 3, 2.35], ["R", 5, 0.9]] as const).map(([l, x, z]) => (
            <group key={l} position={[x, 0, z]}>
              <Piece d={["c", 0, 0.05, 0, 1.7, 0.1, 1.1, "#B87A45"]} />
              <Tag text={l} p={[-1.05, 0.3, 0]} h={0.4} bg="#A84A08" fg="#FFFFFF" />
            </group>
          ))}
          <Piece d={["c", -1.7, 0.14, 0.4, 1.8, 0.28, 1.6, "#C9A06A"]} />
          <Tag text="Test stand" p={[-1.7, 0.12, 1.24]} h={0.28} />
          {on && <Plant key={on} name={on} p={[-1.7, 0.28, 0.2]} push={world.push} scale={1.05} stick={on === "Bougainvillea"} />}
        </>
      ),
      carry: {
        items: Q19.map((n, i) => ({ id: n, name: n, home: (i < 3 ? [-5.7 + i * 1.2, 0.8, -0.6] : [-5.7 + (i - 3) * 1.2, 0.02, 1]) as V3, node: (
          <group>
            <Piece d={["k", 0, 0.16, 0, 0.48, 0.38, 0.48, "#C4643A", 3.1416]} />
            <Piece d={["c", 0, 0.34, 0, 0.5, 0.06, 0.5, "#B0552F"]} />
            <Plant name={n} p={[0, 0.34, 0]} scale={0.3} stick={n === "Bougainvillea"} />
            <Tag text={n} p={[0, 0.04, 0.36]} h={0.22} />
          </group>
        ) })),
        spots: [
          { id: "stand", name: "Test stand", at: [-1.05, 0.3, 1.05], one: true, hit: [2.2, 2, 1.4] },
          { id: "P", name: "P", at: [0.75, 0.1, 2.3], cols: 3, gap: 0.55, row: [0, 0.3, -0.25], hit: [1.7, 0.9, 1] },
          { id: "Q", name: "Q", at: [3.15, 0.1, 2.3], cols: 3, gap: 0.55, row: [0, 0.3, -0.25], hit: [1.7, 0.9, 1] },
          { id: "R", name: "R", at: [5.15, 0.1, 0.85], cols: 3, gap: 0.55, row: [0, 0.3, -0.25], hit: [1.7, 0.9, 1] },
        ],
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
      controls: <Push disabled={ro || !on} onClick={() => patch({ push: world.push + 1 })} icon={<Hand className={icon} />}>Push the plant on the stand</Push>,
    };
  },
});
function Post({ x, text }: { x: number; text: string }) {
  return (
    <group position={[x, 0, 0.2]}>
      <Piece d={["c", 0, 0.6, 0, 0.09, 1.2, 0.09, "#8A5A34"]} />
      <Piece d={["r", 0, 1.35, 0, 2.3, 0.5, 0.1, "#FFFFFF"]} />
      <Tag text={text} p={[0, 1.35, 0.06]} h={0.21} />
    </group>
  );
}

/* ── 20: the word-chop wall ───────────────────────────────────── */

const BOXES = ["COT", "AR", "NIP", "TON", "TUR", "ONI", "RIC", "TE", "ROO", "ME", "NUT", "SUG", "ON", "WAL", "TU", "SE"];
/** What a real plant name brings out of the ground. */
const GIVES: Record<string, { thing: string; plant?: string }> = { COTTON: { thing: "Cotton", plant: "Cotton" }, TURMERIC: { thing: "Turmeric" }, TURNIP: { thing: "Turnip", plant: "Turnip" }, ONION: { thing: "Onion" }, WALNUT: { thing: "Almond" }, SUGAR: { thing: "Sugar", plant: "Sugarcane" }, ROSE: { thing: "Perfume", plant: "Rose" } };
export const Station20 = station<{ rail: number[] }>(20, {
  title: "The word-chop wall",
  goal: "Tap boxes in order to join them on the rail. When they spell something real, it appears beside the wall. Note the box numbers.",
  start: { rail: [] },
  view: { target: [0, 1.5, 0] },
  ui: ({ world, ro, patch }) => {
    const word = world.rail.map((i) => BOXES[i]).join("");
    const g = GIVES[word];
    return {
      readout: world.rail.length ? <Meter label={world.rail.map((i) => i + 1).join(", ")} value={word} /> : null,
      scene: (
        <>
          <Piece d={["b", 0, 1.72, -0.35, 5.1, 2.8, 0.14, "#E9C77A"]} />
          <ChopWall boxes={BOXES} rail={world.rail} onRail={(rail) => patch({ rail })} disabled={ro} p={[0, 1.95, 0]} railAt={[0, -1.6, 1]} />
          {g && (
            <group key={word}>
              <Piece d={["c", 4, 0.15, 0.2, 1.8, 0.3, 1.5, "#B87A45"]} />
              <Thing name={g.thing} p={[4, 0.3, 0.4]} scale={1.5} />
              {g.plant && <Plant name={g.plant} p={[-4, 0, 0.2]} scale={1.2} />}
            </group>
          )}
        </>
      ),
      controls: <Push disabled={ro || !world.rail.length} onClick={() => patch({ rail: [] })}>Clear the rail</Push>,
    };
  },
});
