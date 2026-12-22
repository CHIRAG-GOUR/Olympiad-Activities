"use client";

import React from "react";
import { Lightbulb, Scissors, Sprout } from "lucide-react";
import { Meter, Push, type WorldTheme } from "../world/Frame";
import { Glide, Live, Swell, span, worldOf } from "../world/make";
import { Outdoors } from "../world/outdoors";
import { Halo, type V3 } from "../world/parts";
import { PLANTS, Plant, giveOf } from "../world/plants";
import { Piece, Tag, Thing, heap, ring, type Solid } from "../world/things";

/** Class 2 "Self Test 1 & 2": a hill vineyard with a little spice shop. */
const VINEYARD: WorldTheme = {
  place: "The vineyard and spice shop",
  bg: "#F9F1FB",
  air: "#F3DDF0",
  panel: "#FFFFFF",
  line: "#E2CBE8",
  ink: "#311B3A",
  muted: "#614A6B",
  accent: "#7A2C90",
  onAccent: "#FFFFFF",
};
const icon = "h-5 w-5";
const FOUR = [-3.7, -1.25, 1.25, 3.7];

function Place({ children, fov, aspect }: { children: React.ReactNode; fov: number; aspect: number }) {
  return (
    <Outdoors fov={fov} aspect={aspect} sky={["#D9A7E0", "#FFF1EA"]} grass="#B5CC8A" hills={["#C9B6DD", "#D8C7E4", "#BFA9D6"]} trees={false} clouds={false}>
      {/* Rows of vines climbing the slope. */}
      {[-9, -6.6, -4.2].map((z, r) =>
        Array.from({ length: 9 }, (_, i) => {
          const x = (i - 4) * 1.9 + (r % 2) * 0.6;
          return (
            <group key={`${z}${i}`} position={[x, (2 - r) * 0.45, z]}>
              <Piece d={["b", 0, 0.5, 0, 0.09, 1, 0.09, "#8A6A48"]} />
              <Piece d={["s", 0, 0.85, 0, 1.5, 0.5, 0.5, r % 2 ? "#6FA552" : "#82B45E"]} />
              {[-0.4, 0.1, 0.5].map((g) => <Piece key={g} d={["s", g, 0.62, 0.24, 0.2, 0.3, 0.2, "#7D3F98"]} />)}
            </group>
          );
        })
      )}
      {/* The shop, with a striped awning. */}
      <group position={[7.4, 0, -4.2]}>
        <Piece d={["b", 0, 1.2, 0, 3.4, 2.4, 1.6, "#FBE3C8"]} />
        <Piece d={["b", 0, 1.1, 0.82, 2.4, 1.2, 0.04, "#7A4A2B"]} />
        {[-1.4, -0.7, 0, 0.7, 1.4].map((x, i) => <Piece key={x} d={["b", x, 2, 1.15, 0.7, 0.06, 0.9, i % 2 ? "#FFFFFF" : "#B0417E", 0.45]} />)}
        <Piece d={["b", 0, 2.5, 0, 3.7, 0.16, 1.9, "#B0417E"]} />
      </group>
      {children}
    </Outdoors>
  );
}
const station = worldOf(VINEYARD, { position: [0, 2.9, 10.6], target: [0, 1.2, 0], aspect: 2.7 }, Place);

function Counter({ w = 10, y = 0.52, d = 1.8 }: { w?: number; y?: number; d?: number }) {
  return (
    <>
      <Piece d={["b", 0, y - 0.06, 0.1, w, 0.12, d, "#E7B98A"]} />
      <Piece d={["b", 0, (y - 0.12) / 2, 0.1, w - 0.4, y - 0.12, d - 0.5, "#B0417E"]} />
    </>
  );
}

/* ── 1: the dark shed ─────────────────────────────────────────── */

const MUSH = (x: number, s: number): Solid[] => [["c", x, 0.3 * s, 0, 0.24 * s, 0.6 * s, 0.24 * s, "#F7EFE0"], ["d", x, 0.5 * s, 0, 0.95 * s, 0.7 * s, 0.95 * s, "#D8B48A"], ["c", x, 0.5 * s, 0, 0.9 * s, 0.03, 0.9 * s, "#B58E66"]];
export const Station1 = station<{ dark: boolean }>(1, {
  title: "The dark shed",
  goal: "Let some weeks pass in the sunshine, then try again in the dark shed. Which one does not need light, and has no green leaves at all?",
  start: { dark: false },
  time: { end: 1, rate: 0.25, start: "Let weeks pass", label: (t) => `week ${Math.round(t * 8)}` },
  ui: ({ world, ro, patch, clock }) => {
    const live = () => (world.dark ? 0.6 - clock.t * 0.42 : 0.6 + clock.t * 0.4);
    return {
      scene: (
        <>
          {["Palm", "", "Banyan", "Apple"].map((n, i) => (
            <group key={i}>
              <Piece d={["c", FOUR[i], 0.03, 0, 2.2, 0.06, 1.8, "#7A5230"]} />
              {n ? <Plant name={n} p={[FOUR[i], 0.06, 0]} scale={1.05} grow={live} /> : (
                <group position={[FOUR[i], 0.06, 0.1]}>
                  <Piece d={["c", 0, 0.22, 0, 0.44, 1.9, 0.44, "#7A4E2B", 0, 0, 1.5708]} />
                  <Live p={[0, 0.36, 0.05]} move={(g) => g.scale.setScalar(0.65 + clock.t * 0.55)}>{[...MUSH(-0.25, 1.1), ...MUSH(0.55, 0.65)].map((d, k) => <Piece key={k} d={d} />)}</Live>
                </group>
              )}
              <Tag text={`Picture ${"ABCD"[i]}`} p={[FOUR[i], 0.16, 1.35]} h={0.3} />
            </group>
          ))}
          {/* The shed closes over all four. */}
          <Glide p={[0, world.dark ? 0 : 7, -1.6]} rate={3}>
            <Piece d={["b", 0, 2, 0, 11.4, 4.2, 0.1, "#6E5A86"]} />
            {[-4.6, -2.3, 0, 2.3, 4.6].map((x) => <Piece key={x} d={["b", x, 2, 0.07, 0.06, 4.2, 0.02, "#7F6B98"]} />)}
          </Glide>
          {!world.dark && <Halo position={[-4.6, 3.4, -1]} size={3} color="#FFD66B" power={0.8} />}
        </>
      ),
      controls: <Push on={world.dark} disabled={ro} onClick={() => { clock.set(0); patch({ dark: !world.dark }); }} icon={<Lightbulb className={icon} />}>{world.dark ? "Open the shed" : "Close the dark shed"}</Push>,
    };
  },
});

/* ── 2: the height steps ──────────────────────────────────────── */

export const Station2 = station<{ at: Record<string, string> }>(2, {
  title: "Steps for a photo",
  goal: "Let the three plants grow up fully. Then carry their name cards to the photo steps, from shortest to tallest.",
  start: { at: {} },
  time: { end: 1, rate: 0.28, start: "Let them grow", label: (t) => `year ${Math.round(t * 6)}` },
  ui: ({ world, patch, clock }) => {
    const P: [string, number][] = [["Shrub", -4.6], ["Tree", -2.6], ["Herb", -0.7]];
    return {
      scene: (
        <>
          {P.map(([n, x]) => (
            <group key={n}>
              <Piece d={["c", x, 0.03, -0.3, 1.7, 0.06, 1.4, "#7A5230"]} />
              <Plant name={n} p={[x, 0.06, -0.3]} grow={() => 0.15 + clock.t * 0.85} scale={1.1} />
              {/* A string level with the top of the plant. */}
              <Live p={[x, 0, -0.95]} move={(g) => { g.position.y = 0.06 + (0.12 + 0.88 * (0.15 + clock.t * 0.85)) * PLANTS[n].h * (n === "Tree" ? 1.42 : n === "Shrub" ? 1.2 : 1.18); }}><Piece d={["b", 0.6, 0, 0, 2.2, 0.03, 0.03, "#D1437F"]} /></Live>
            </group>
          ))}
          {[["Shortest", 0.5], ["Middle", 1.1], ["Tallest", 1.7]].map(([n, h], i) => (
            <group key={n as string} position={[1.55 + i * 1.7, 0, 0]}>
              <Piece d={["b", 0, (h as number) / 2, 0, 1.6, h as number, 1.4, ["#F6C1DA", "#E48BB8", "#C95A97"][i]]} />
              <Tag text={n as string} p={[0, (h as number) / 2, 0.72]} h={0.3} />
            </group>
          ))}
        </>
      ),
      carry: {
        items: P.map(([n, x]) => ({ id: n, name: n, home: [x, 0.2, 1.35] as V3, node: <Tag text={n} p={[0, 0, 0]} h={0.42} bg="#FFE08A" /> })),
        spots: ["Shortest", "Middle", "Tallest"].map((n, i) => ({ id: n, name: n, at: [1.55 + i * 1.7, 0.75 + i * 0.6, 0.5] as V3, one: true, hit: [1.6, 1.6, 1] as V3 })),
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
    };
  },
});

/* ── 3: hang the grape bag ────────────────────────────────────── */

function BagOn({ name, x, load, scale }: { name: string; x: number; load: () => number; scale: number }) {
  const h = PLANTS[name].h * scale * (name === "Tree" ? 0.66 : 0.86);
  return (
    <Live p={[x, h, 0.35]} move={(g) => {
      const a = load() * giveOf(name);
      g.position.set(x + h * Math.sin(a * 0.62) * 0.95, 0.1 + h * Math.cos(a * 0.9), 0.35);
      g.scale.setScalar(0.75 + load() * 0.4);
    }}>
      <Piece d={["c", 0, -0.1, 0, 0.02, 0.24, 0.02, "#5B4636"]} />
      <Piece d={["s", 0, -0.36, 0, 0.42, 0.42, 0.36, "#D9A05F"]} />
      {heap(6, 0.14, (hx, y, z) => ["s", hx, -0.22 + y, z, 0.13, 0.13, 0.13, "#7D3F98"]).map((d, i) => <Piece key={i} d={d} />)}
    </Live>
  );
}
export const Station3 = station<{ v: Record<string, 0 | 1>; stick: boolean }>(3, {
  title: "Hang the grape bag",
  goal: "Slide to put more grapes in the bags and see which stems hold. Try the climber with its stick and without. Then mark each pair.",
  start: { v: {}, stick: true },
  judged: true,
  time: { end: 1, rate: 0.35, start: "Fill the bags", label: (t) => `${Math.round(t * 10)} bunches` },
  ui: ({ world, ro, patch, clock }) => ({
    scene: [["Herb", 1.7], ["Tree", 1.05], ["Shrub", 1.4], ["Grapevine", 1.15]].map(([n, s], i) => (
      <group key={n as string}>
        <Piece d={["c", FOUR[i], 0.03, 0, 2, 0.06, 1.6, "#7A5230"]} />
        <Plant key={`${world.stick}`} name={n as string} p={[FOUR[i], 0.06, 0]} scale={s as number} wind={() => clock.t} stick={i === 3 && world.stick} />
        {i < 3 && <BagOn name={n as string} x={FOUR[i]} load={() => clock.t} scale={s as number} />}
        <Tag text={["A. Herb", "B. Tree", "C. Shrub", "D. Climber"][i]} p={[FOUR[i], 0.14, 1.25]} h={0.3} />
      </group>
    )),
    controls: <Push on={world.stick} disabled={ro} onClick={() => patch({ stick: !world.stick })}>{world.stick ? "Take the climber's stick away" : "Give the climber a stick"}</Push>,
  }),
});

/* ── 4: Pranav's sticks ───────────────────────────────────────── */

type W4 = { v: Record<string, 0 | 1>; sticks: boolean; paint: boolean };
export const Station4 = station<W4>(4, {
  title: "Pranav's vineyard",
  goal: "Grow the vines with sticks and without, and paint the sticks to see if beauty matters. The herb and the shrub have no stick at all. Mark each reason.",
  start: { v: {}, sticks: true, paint: false },
  judged: true,
  time: { end: 1, rate: 0.25, start: "Grow everything", label: (t) => `month ${Math.round(t * 6)}` },
  ui: ({ world, ro, patch, clock }) => ({
    scene: (
      <>
        <Piece d={["b", -1.9, 0.04, 0, 6.6, 0.08, 1.8, "#7A5230"]} />
        {[-4.2, -2, 0.2].map((x) => (
          <group key={`${x}${world.sticks}`}>
            <Plant name="Grapevine" p={[x, 0.08, 0]} scale={1.3} stick={world.sticks} grow={() => 0.1 + clock.t * 0.9} />
            {world.sticks && world.paint && [0, 1, 2, 3, 4].map((i) => <Piece key={i} d={["c", x, 0.45 + i * 0.5, 0, 0.12, 0.25, 0.12, i % 2 ? "#F6C915" : "#D1437F"]} />)}
          </group>
        ))}
        {world.sticks && <Piece d={["b", -1.9, 2.55, 0, 5.4, 0.08, 0.08, world.paint ? "#2E86AB" : "#B98650"]} />}
        {[["Mint", 2.6, "a herb"], ["Rose", 4.5, "a shrub"]].map(([n, x, t]) => (
          <group key={n as string}>
            <Piece d={["c", x as number, 0.04, 0, 1.6, 0.08, 1.4, "#7A5230"]} />
            <Plant name={n as string} p={[x as number, 0.08, 0]} scale={1.35} grow={() => 0.1 + clock.t * 0.9} />
            <Tag text={t as string} p={[x as number, 0.14, 1.1]} h={0.3} />
          </group>
        ))}
        <Tag text="grapevines" p={[-1.9, 0.14, 1.1]} h={0.3} />
      </>
    ),
    controls: (
      <>
        <Push on={world.sticks} disabled={ro} onClick={() => patch({ sticks: !world.sticks })}>{world.sticks ? "Take the sticks away" : "Put the sticks in"}</Push>
        <Push on={world.paint} disabled={ro || !world.sticks} onClick={() => patch({ paint: !world.paint })}>{world.paint ? "Plain sticks" : "Paint the sticks"}</Push>
      </>
    ),
  }),
});

/* ── 5: how many snips? ───────────────────────────────────────── */

const Q5: [string, number][] = [["Mint", 1], ["Spinach", 1], ["Coriander", 1], ["Rose", 9]];
export const Station5 = station<{ snips: Record<string, number> }>(5, {
  title: "How many snips?",
  goal: "Snip through each stem with the garden scissors. Count the snips you need. Soft green stems give way at once.",
  start: { snips: {} },
  ui: ({ world, ro, patch }) => ({
    scene: Q5.map(([n, need], i) => {
      const k = Math.min(need, world.snips[n] ?? 0);
      const cut = k >= need;
      return (
        <group key={n}>
          <Piece d={["k", FOUR[i], 0.35, 0, 1.1, 0.9, 1.1, "#C4643A", 3.1416]} />
          <Piece d={["c", FOUR[i], 0.7, 0, 1, 0.1, 1, "#6B4427"]} />
          {/* The cut stumps stay behind in the pot. */}
          {[-0.1, 0, 0.1].map((x) => <Piece key={x} d={["c", FOUR[i] + x, 0.84, 0.05, need > 1 ? 0.09 : 0.04, 0.2, 0.04, need > 1 ? "#7A4E2B" : "#7DBB5A"]} />)}
          <Glide p={[FOUR[i] + (cut ? 0.55 : 0), cut ? 0.72 : 0.78, cut ? 0.55 : 0]} r={[0, 0, cut ? -1.35 : 0]} rate={6}>
            <Plant name={n} scale={1.45} />
          </Glide>
          <Snipper x={FOUR[i]} n={world.snips[n] ?? 0} />
          {need > 1 && k > 0 && !cut && <Piece d={["b", FOUR[i], 0.95, 0.12, 0.24 * (k / need), 0.05, 0.12, "#E8C08A"]} />}
          <Tag text={`Picture ${"ABCD"[i]}: ${k} ${k === 1 ? "snip" : "snips"}`} p={[FOUR[i], 0.12, 1]} h={0.27} />
        </group>
      );
    }),
    controls: Q5.map(([n, need], i) => <Push key={n} disabled={ro || (world.snips[n] ?? 0) >= need} onClick={() => patch({ snips: { ...world.snips, [n]: (world.snips[n] ?? 0) + 1 } })} icon={<Scissors className={icon} />}>Snip {"ABCD"[i]}</Push>),
  }),
});
function Snipper({ x, n }: { x: number; n: number }) {
  const t = React.useRef(9);
  const seen = React.useRef(n);
  const a = React.useRef(0);
  return (
    <Live p={[x - 0.6, 0.98, 0.25]} move={(g, _, dt) => {
      if (n !== seen.current) { seen.current = n; t.current = 0; }
      t.current += dt;
      g.visible = t.current < 0.9;
      a.current = Math.abs(Math.cos(Math.min(1, t.current / 0.35) * 3.14)) * 0.35;
      g.children[0].rotation.z = a.current;
      g.children[1].rotation.z = -a.current;
    }}>
      {[1, -1].map((s) => (
        <group key={s}>
          <Piece d={["b", 0.3, 0, 0, 0.66, 0.07, 0.03, "#C9D2DA"]} />
          <Piece d={["t", -0.3, s * -0.09, 0, 0.24, 0.08, 1, "#7A2C90"]} />
        </group>
      ))}
    </Live>
  );
}

/* ── 6: take one part away ────────────────────────────────────── */

type Gone = "" | "root" | "stem" | "leaf" | "flower";
export const Station6 = station<{ v: Record<string, 0 | 1>; gone: Gone }>(6, {
  title: "Take one part away",
  goal: "Take one part off the plant, then let two weeks pass with wind and sun. What can the plant no longer do? Mark each match.",
  start: { v: {}, gone: "" },
  judged: true,
  time: { end: 14, rate: 2.4, start: "Let two weeks pass", label: (t) => `day ${Math.round(t)}` },
  ui: ({ world, ro, patch, clock }) => {
    const u = () => clock.t / 14;
    const { gone } = world;
    const weak = () => (gone === "root" || gone === "leaf" ? 1 - u() * 0.35 : 1);
    const one = (x: number, off: Gone, name: string) => (
      <group key={name} position={[x, 0, 0]}>
        <Piece d={["b", 0, 0.42, -0.4, 3.2, 0.84, 0.9, "#7A5230"]} />
        <Piece d={["b", 0, 0.42, 0.06, 3.2, 0.84, 0.02, "#8A6240"]} />
        <Live p={[0, 0.84, 0]} move={(g, t) => {
          g.rotation.z = off === "root" ? -u() * 1.35 : Math.sin(t * 2) * 0.05;
          g.scale.setScalar(off ? weak() : 1);
        }}>
          {off !== "root" && [-0.8, -0.4, 0, 0.4, 0.8].map((a) => <Piece key={a} d={["c", Math.sin(a) * 0.32, -Math.cos(a) * 0.32, 0.12, 0.05, 0.68, 0.05, "#E9D3A6", 0, 0, a]} />)}
          {off !== "stem" && <Piece d={["c", 0, 0.75, 0, 0.12, 1.5, 0.12, off && gone === "leaf" ? "#A9B45A" : "#6BAA48"]} />}
          <group position={[0, off === "stem" ? -0.62 : 0, 0]}>
            {off !== "leaf" && ([[1, 0.55], [-1, 0.85], [1, 1.1]] as const).map(([s, y]) => <Piece key={y} d={["s", s * 0.45, off === "stem" ? 0.68 : y + 0.13, 0, 0.9, 0.34, 0.06, off === "root" ? "#A7B05A" : "#5DAE45", 0, 0, s * 0.3]} />)}
            {off !== "leaf" && off !== "stem" && [0, 1, 2].map((i) => <Live key={i} p={[0.45, 0.7 + i * 0.2, 0.1]} move={(g) => { g.visible = off !== "root" && u() > 0.1 + i * 0.25; }}><Piece d={["b", 0, 0, 0, 0.11, 0.11, 0.08, "#FFFFFF"]} /></Live>)}
            {off !== "flower" && (
              <>
                <Live p={[0, off === "stem" ? 0.85 : 1.62, 0]} move={(g) => g.scale.setScalar(Math.max(0.01, 1 - span(u(), 0.4, 0.8) * (off === "root" || off === "leaf" ? 0.3 : 1)))}>{ring(7, 0.2, (x2, z) => ["s", x2, z, 0, 0.22, 0.22, 0.08, "#F06292"]).map((d, i) => <Piece key={i} d={d} />)}<Piece d={["s", 0, 0, 0.05, 0.18, 0.18, 0.1, "#F7D04B"]} /></Live>
                {off !== "root" && off !== "leaf" && <Swell p={[0, off === "stem" ? 0.8 : 1.6, 0]} by={() => span(u(), 0.6, 1)}><Piece d={["s", 0, 0, 0, 0.36, 0.42, 0.3, "#B98650"]} />{[-0.08, 0, 0.08].map((x2) => <Piece key={x2} d={["s", x2, 0, 0.14, 0.07, 0.11, 0.05, "#33211A"]} />)}</Swell>}
              </>
            )}
          </group>
        </Live>
        <Tag text={name} p={[-1, 0.18, 0.12]} h={0.28} />
      </group>
    );
    return {
      scene: <>{one(-2.6, "", "whole plant")}{one(2.6, gone, gone ? `no ${gone}` : "your plant")}</>,
      readout: gone === "stem" ? <Meter label="Leaves and flower" value="lie on the soil, far from the light" /> : null,
      controls: (["root", "stem", "leaf", "flower"] as const).map((g) => <Push key={g} on={gone === g} disabled={ro} onClick={() => { clock.set(0); patch({ gone: gone === g ? "" : g }); }} icon={<Scissors className={icon} />}>No {g}</Push>),
    };
  },
});

/* ── 7: put them back in the soil ─────────────────────────────── */

export const Station7 = station<Record<string, never>>(7, {
  title: "Put them back in the soil",
  goal: "Plant the four again and let them grow. Buds and shoots come out of stems. A root sends out thin side roots all the way down.",
  start: {},
  time: { end: 1, rate: 0.24, start: "Let them grow", label: (t) => `day ${Math.round(t * 20)}` },
  ui: ({ clock }) => {
    const u = () => clock.t;
    const shoot = (x: number, y: number, k: number, c = "#9CCB4E") => <Swell key={`${x}`} up p={[x, y, 0.1]} by={() => span(u(), 0.1 + k * 0.1, 0.8)}><Piece d={["c", 0, 0.45, 0, 0.09, 0.9, 0.09, c]} /><Piece d={["s", 0.12, 0.85, 0, 0.3, 0.12, 0.08, "#5DAE45", 0, 0, 0.6]} /><Piece d={["s", -0.12, 0.8, 0, 0.3, 0.12, 0.08, "#5DAE45", 0, 0, -0.6]} /></Swell>;
    const hairs = (xs: number[], y: number, len = 0.4, turn = 1.2) => xs.map((x) => <Swell key={x} p={[x, y, 0.12]} by={() => span(u(), 0.15, 0.7)}><Piece d={["c", 0, -len / 2, 0, 0.025, len, 0.025, "#F3E3C4", 0, 0, x * turn]} /></Swell>);
    return {
      scene: (
        <>
          <Piece d={["b", 0, 0.62, -0.5, 10.6, 1.24, 0.8, "#7A5230"]} /><Piece d={["b", 0, 1.25, -0.5, 10.6, 0.05, 0.84, "#A8C66C"]} />
          <mesh position={[0, 0.65, 0.55]}><boxGeometry args={[10.6, 1.28, 0.03]} /><meshPhysicalMaterial color="#EADDF3" transparent opacity={0.16} depthWrite={false} /></mesh>
          {/* A: onion — a bulb of leaf bases. */}
          <group position={[FOUR[0], 0.3, 0]}><Thing name="Onion" scale={1.35} />{[-0.12, 0, 0.12].map((x, i) => <Swell key={x} up p={[x, 0.8, 0.02]} by={() => span(u(), 0.1 * i, 0.7)}><Piece d={["c", 0, 0.6, 0, 0.1, 1.2, 0.1, "#5DA548", 0, 0, -x * 1.4]} /></Swell>)}{hairs([-0.15, -0.05, 0.05, 0.15], 0.05, 0.28)}</group>
          {/* B: ginger. */}
          <group position={[FOUR[1], 0.35, 0]}><Thing name="Ginger" scale={1.45} />{shoot(-0.42, 0.55, 0)}{shoot(0.42, 0.6, 1)}{shoot(-0.05, 0.62, 2)}{hairs([-0.3, 0, 0.3], 0.1, 0.35, 0.8)}</group>
          {/* C: carrot. */}
          <group position={[FOUR[2], 0.1, 0]}>
            <Piece d={["k", 0, 0.6, 0.05, 0.5, 1.1, 0.5, "#F07C1F", 3.1416]} />
            <Swell p={[0, 1.12, 0]} by={() => 0.2 + span(u(), 0, 0.7) * 0.8}><Plant name="Carrot" scale={1.4} /></Swell>
            {[1, 0.8, 0.6, 0.42, 0.25].map((y, i) => [-1, 1].map((s) => <Swell key={`${y}${s}`} p={[s * (0.2 - i * 0.035), y, 0.2]} by={() => span(u(), 0.1 + i * 0.08, 0.7 + i * 0.05)}><Piece d={["c", s * 0.2, -0.05, 0, 0.024, 0.44, 0.024, "#F9E2C6", 0, 0, s * 1.25]} /></Swell>))}
          </group>
          {/* D: potato. */}
          <group position={[FOUR[3], 0.35, 0]}><Thing name="Potato" scale={1.35} />{shoot(-0.24, 0.55, 0)}{shoot(0.08, 0.6, 1)}{shoot(0.34, 0.5, 2)}{hairs([-0.24, 0.08, 0.34], 0.62, 0.22, 2)}</group>
          {FOUR.map((x, i) => <Tag key={x} text={`Picture ${"ABCD"[i]}`} p={[x, 0.1, 0.72]} h={0.3} />)}
        </>
      ),
    };
  },
});

/* ── 8: run the factory backwards ─────────────────────────────── */

const PEN: Solid[] = [["c", 0, 0.3, 0, 0.7, 0.6, 0.7, "#AEB7BF"], ["c", 0, 0.61, 0, 0.6, 0.02, 0.6, "#FFFFFF"], ["t", 0, 0.62, 0, 0.6, 0.03, 1, "#8A939C", 0.3]];
const TAP: Solid[] = [["c", 0, 0.7, 0, 0.5, 1.4, 0.5, "#8A6A48"], ["s", 0, 1.5, 0, 1.1, 0.7, 0.9, "#4DA050"], ["b", 0, 0.8, 0.26, 0.46, 0.05, 0.04, "#FFFFFF", 0, 0, -0.5], ["c", 0.14, 0.4, 0.36, 0.24, 0.2, 0.24, "#33270F"], ["c", 0.14, 0.51, 0.36, 0.2, 0.01, 0.2, "#FFFFFF"]];
const LINES8: { now: string; steps: [Solid[] | { plant: string }, string][] }[] = [
  { now: "Tea", steps: [[heap(12, 0.34, (x, y, z, i) => ["s", x, y + 0.03, z, 0.24, 0.05, 0.08, "#4A2F1B", 0, i, 0.3]), "dried leaves"], [{ plant: "Tea" }, "tea bush"]] },
  { now: "Eraser", steps: [[[["b", 0, 0.1, 0, 0.9, 0.06, 0.6, "#F3E9D2"], ["b", 0, 0.17, 0, 0.9, 0.05, 0.6, "#E9DCBD"]], "raw sheets"], [TAP, "white sap from a trunk"]] },
  { now: "Oil", steps: [[heap(20, 0.32, (x, y, z) => ["s", x, y, z, 0.09, 0.09, 0.09, "#5A3A1E"]), "crushed seeds"], [{ plant: "Mustard" }, "yellow field crop"]] },
  { now: "Ghee", steps: [[[["c", 0, 0.03, 0, 0.72, 0.05, 0.5, "#E8EEF3"], ["r", 0, 0.17, 0, 0.5, 0.22, 0.28, "#FBE58A"]], "heated butter"], [PEN, "a pail of milk"]] },
];
export const Station8 = station<Record<string, never>>(8, {
  title: "Run the factory backwards",
  goal: "Slide back in time and see what each product was before, and before that. Which one did not begin with a plant?",
  start: {},
  time: { end: 2, rate: 0.5, start: "Go back in time", label: (t) => (t < 0.5 ? "now" : t < 1.5 ? "before" : "long before") },
  ui: ({ clock }) => ({
    scene: (
      <>
        <Counter />
        {LINES8.map((l, i) => (
          <group key={l.now} position={[FOUR[i], 0.52, 0.1]}>
            <Piece d={["c", 0, 0.04, 0, 1.9, 0.08, 1.4, "#FFFFFF"]} />
            {[0, 1, 2].map((k) => (
              <Live key={k} p={[0, 0.08, 0]} move={(g) => { const v = Math.max(0.001, 1 - Math.abs(clock.t - k) * 1.8); g.scale.setScalar(Math.min(1, v * 1.4)); g.visible = v > 0.01; g.rotation.y = (clock.t - k) * 2; }}>
                {k === 0 ? <Thing name={l.now} scale={1.5} /> : "plant" in l.steps[k - 1][0] ? <Plant name={(l.steps[k - 1][0] as { plant: string }).plant} scale={1.1} /> : <Thing solids={l.steps[k - 1][0] as Solid[]} scale={1.25} />}
              </Live>
            ))}
            {[0, 1, 2].map((k) => <Live key={k} move={(g) => { g.visible = Math.round(clock.t) === k; }}><Tag text={k ? l.steps[k - 1][1] : `Picture ${"ABCD"[i]}`} p={[0, -0.22, 0.96]} h={0.27} /></Live>)}
          </group>
        ))}
      </>
    ),
  }),
});

/* ── 9: a drop for Raju's tooth ───────────────────────────────── */

const Q9: Record<string, { eases: number; oil: string }> = { Clove: { eases: 1, oil: "#8E5A2B" }, Turmeric: { eases: 0.15, oil: "#E0A03A" }, Chilli: { eases: -0.6, oil: "#D3231A" }, Cardamom: { eases: 0.1, oil: "#8DB35A" } };
export const Station9 = station<{ at: Record<string, string> }>(9, {
  title: "A drop for Raju's tooth",
  goal: "Compare each spice with the picture. Press its oil, let a drop fall on the aching tooth and watch Raju's tooth feel better or worse.",
  start: { at: {} },
  time: { end: 1, rate: 0.4, start: "Press the oil", label: (t) => (t < 0.45 ? "pressing" : t < 0.65 ? "a drop falls" : "on the tooth") },
  ui: ({ world, patch, clock }) => {
    const on = Object.keys(world.at)[0];
    const s = on ? Q9[on] : null;
    const ease = () => (s ? s.eases * span(clock.t, 0.65, 0.95) : 0);
    return {
      scene: (
        <>
          <Counter />
          <group position={[-0.4, 0.52, 0.1]}>
            <Piece d={["c", 0, 0.12, 0, 1.3, 0.24, 1.1, "#8A939C"]} />
            {[-0.6, 0.6].map((x) => <Piece key={x} d={["c", x, 0.95, -0.2, 0.09, 1.7, 0.09, "#5B6470"]} />)}<Piece d={["b", 0, 1.8, -0.2, 1.4, 0.14, 0.24, "#5B6470"]} />
            <Live p={[0, 1.4, 0]} move={(g) => { g.position.y = 1.45 - span(clock.t, 0, 0.45) * 0.75; }}><Piece d={["c", 0, 0, 0, 0.9, 0.16, 0.8, "#7A2C90"]} /><Piece d={["c", 0, 0.35, -0.1, 0.12, 0.7, 0.12, "#5B6470"]} /></Live>
            <Piece d={["c", 0.95, 0.42, 0, 0.1, 0.8, 0.1, "#C9D2DA", 0, 0, 1.1]} />
          </group>
          {s && <Live p={[1, 1, 0.2]} move={(g) => { const k = span(clock.t, 0.4, 0.65); g.position.set(1 + k * 1.6, 0.85 + Math.sin(k * 3.14) * 0.6 + k * 0.6, 0.35); g.visible = clock.t > 0.4 && clock.t < 0.7; }}><Piece d={["s", 0, 0, 0, 0.2, 0.28, 0.2, s.oil]} /></Live>}
          {/* The tooth and its face. */}
          <group position={[3.4, 0.52, 0]}>
            <Piece d={["r", 0, 0.92, 0, 1.7, 1.2, 1, "#FFFFFF"]} />{[-0.5, 0.5].map((x) => <Piece key={x} d={["k", x, 0.22, 0, 0.66, 0.6, 0.7, "#F4F1EA", 3.1416]} />)}
            <Piece d={["s", -0.4, 1.45, 0.3, 0.3, 0.14, 0.26, "#6B4A3A"]} />
            {[-0.35, 0.35].map((x) => <Piece key={x} d={["s", x, 1.1, 0.5, 0.14, 0.2, 0.06, "#311B3A"]} />)}
            <Live p={[0, 0.8, 0.52]} move={(g) => { const e = ease(); g.scale.set(1, e > 0.4 ? -1 : 1, 1); }}><mesh><torusGeometry args={[0.22, 0.035, 8, 24, Math.PI]} /><meshBasicMaterial color="#311B3A" /></mesh></Live>
            {/* Red ache around the tooth. */}
            {[0, 1, 2, 3, 4].map((i) => <Live key={i} p={[-1 + i * 0.5, 2, 0]} move={(g, t) => { g.scale.setScalar(Math.max(0.01, (1 - ease()) * (0.7 + 0.3 * Math.sin(t * 6 + i)))); }}><Piece d={["k", 0, 0, 0, 0.18, 0.36, 0.08, "#E0315A", 0, 0, (2 - i) * 0.35]} /></Live>)}
          </group>
          <Tag text="Raju's tooth" p={[3.4, 0.4, 1.02]} />
        </>
      ),
      carry: {
        items: Object.keys(Q9).map((n, i) => ({ id: n, name: n, home: [-4.4 + (i % 2) * 1.7, 0.52, i < 2 ? -0.35 : 0.6] as V3, node: <><Thing name={n} scale={1.1} /><Tag text={n} p={[0.1, 0.04, 0.36]} h={0.25} /></> })),
        spots: [{ id: "press", name: "Under the press", at: [-0.4, 0.76, 0.15], one: true, hit: [1.6, 1.8, 1.2] }],
        at: world.at,
        onPlace: (at) => { clock.set(0); patch({ at }); },
      },
    };
  },
});

/* ── 10: weave a shirt ────────────────────────────────────────── */

const Q10: Record<string, string> = { Jute: "Jute", Cotton: "Cotton", Wool: "", Linen: "Flax" };
const CLOTH: Record<string, string> = { Jute: "#C8A465", Cotton: "#FFFFFF", Wool: "#EFE6D2", Linen: "#E3DCC3" };
export const Station10 = station<{ pick: string }>(10, {
  title: "Weave a shirt",
  goal: "Choose a fibre and weave a shirt. See what gave the fibre and hold it against the plant from the question. Is it the same plant?",
  start: { pick: "" },
  time: { end: 1, rate: 0.35, start: "Weave", label: (t) => `${Math.round(t * 100)}%` },
  ui: ({ world, ro, patch, clock }) => {
    const { pick } = world;
    const c = CLOTH[pick] ?? "#FFFFFF";
    return {
      scene: (
        <>
          <Piece d={["c", -4, 0.05, 0, 2.2, 0.1, 1.8, "#7A5230"]} />
          <Plant name="Cotton" p={[-4, 0.1, 0]} scale={1.75} />
          <Tag text="Plant in the figure" p={[-4, 0.14, 1.25]} h={0.28} />
          <Piece d={["c", -1, 0.05, 0, 2.2, 0.1, 1.8, "#C9A6D6"]} />
          {pick && (Q10[pick] ? <Plant key={pick} name={Q10[pick]} p={[-1, 0.1, 0]} scale={pick === "Cotton" ? 1.75 : 1.25} /> : (
            <group position={[-1, 0.1, 0]} scale={1.4}>{[...ring(8, 0.36, (x, z): Solid => ["s", x, 0.72, z, 0.52, 0.5, 0.46, "#FBF7EE"]), ["s", 0.66, 0.86, 0, 0.34, 0.36, 0.28, "#4A4038"] as Solid, ...[-0.3, 0.3].flatMap((x) => [-0.16, 0.16].map((z): Solid => ["c", x, 0.24, z, 0.1, 0.5, 0.1, "#4A4038"]))].map((d, i) => <Piece key={i} d={d} />)}</group>
          ))}
          <Tag text={pick ? `${pick} comes from this` : "Pick a fibre"} p={[-1, 0.14, 1.25]} h={0.28} />
          {/* The loom, and the shirt growing row by row. */}
          <group position={[3, 0, 0]}>
            {[-1.5, 1.5].map((x) => <Piece key={x} d={["b", x, 1.4, 0, 0.16, 2.8, 0.3, "#8A5A34"]} />)}<Piece d={["b", 0, 2.75, 0, 3.2, 0.16, 0.3, "#8A5A34"]} /><Piece d={["b", 0, 0.3, 0, 3.2, 0.16, 0.3, "#8A5A34"]} />
            {Array.from({ length: 21 }, (_, i) => <Piece key={i} d={["b", -1.2 + i * 0.12, 1.52, 0, 0.012, 2.4, 0.012, "#E9DDEE"]} />)}
            {pick && Array.from({ length: 18 }, (_, i) => {
              const y = 0.55 + i * 0.11;
              const w = i > 12 && i < 17 ? 2.3 : i === 17 ? 1.5 : 1.3;
              return <Live key={i} p={[0, y, 0.05]} move={(g) => g.scale.set(Math.max(0.001, span(clock.t, i / 18, (i + 1) / 18)), 1, 1)}><Piece d={["b", 0, 0, 0, w, 0.1, 0.05, i % 2 ? c : "#F3EDF6"]} /></Live>;
            })}
            <Live p={[0, 0.6, 0.15]} move={(g, t) => { g.position.set(clock.running ? Math.sin(t * 9) * 1.1 : -1.2, 0.55 + clock.t * 1.95, 0.15); }}><Piece d={["s", 0, 0, 0, 0.5, 0.12, 0.14, "#7A2C90"]} /></Live>
          </group>
        </>
      ),
      controls: Object.keys(Q10).map((k) => <Push key={k} on={pick === k} disabled={ro} onClick={() => { clock.set(0); patch({ pick: k }); }} icon={<Sprout className={icon} />}>{k}</Push>),
    };
  },
});
