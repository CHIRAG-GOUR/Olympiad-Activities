"use client";

import React from "react";
import { Hand, Leaf, RotateCw, Scissors, Sprout, Sun } from "lucide-react";
import { SwapRow, plain, spelt } from "../world/blocks";
import { Meter, Push } from "../world/Frame";
import { Glide, Live } from "../world/make";
import { Halo, press, type V3 } from "../world/parts";
import { Plant, isWoody } from "../world/plants";
import { Clump, Limb, Tree3D, shadesOf } from "../world/tree";
import { Basket, Piece, Tag, Thing, ring, type Solid } from "../world/things";
import { Bed, FOUR, TOP, station } from "./Garden";

const icon = "h-5 w-5";
const seedDays = { end: 1, rate: 0.28, start: "Let them grow", label: (t: number) => `week ${Math.round(t * 12)}` };

/* ── 1: name tags for a tree ──────────────────────────────────── */

const PARTS1: V3[] = [[-1.05, 0.95, 0.62], [1.55, 0.44, 1.78], [0.45, 1.33, 0.42], [2.95, 1.42, 0.6]];
const CARDS1: V3[] = [[-1.05, 0.5, 0.85], [0.45, 0.32, 1.7], [0.45, 0.9, 0.62], [2.95, 0.98, 0.8]];
const FEEL = ["", "1 is rough and hard, like armour", "2 is smooth, pale wood with rings", "3 bends a little and carries the leaves", "4 is tiny and opens into new leaves"];
const BARK = "#6E4626";

/** A sawn log lying on the grass, its cut end turned to us so the rings show. */
function Log({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.46, 1.25, 14]} />
        <meshStandardMaterial color={BARK} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 0, 0.627]}>
        <circleGeometry args={[0.4, 32]} />
        <meshStandardMaterial color="#EAC48E" roughness={0.7} />
      </mesh>
      {[0.07, 0.15, 0.23, 0.31, 0.37].map((r) => (
        <mesh key={r} position={[0, 0, 0.629]}>
          <ringGeometry args={[r, r + 0.013, 40]} />
          <meshStandardMaterial color="#C4904F" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

export const Station1 = station<{ at: Record<string, string>; feel: number }>(1, {
  title: "Dress the tree",
  goal: "Touch each numbered part to see what it is like. Then hang the word cards where you think they belong.",
  start: { at: {}, feel: 0 },
  view: { target: [-0.2, 1.4, 0] },
  ui: ({ world, ro, patch }) => ({
    readout: world.feel ? <Meter label="" value={FEEL[world.feel]} /> : null,
    scene: (
      <group position={[0, 0, 0]}>
        <group position={[-1.05, 0, 0]}>
          <Live move={(g, t) => { g.position.x = world.feel === 1 ? Math.sin(t * 40) * 0.008 : 0; }}>
            <Tree3D h={3.45} girth={1.9} wide={1} seed={3} leaf="#5FA544" bark={BARK} />
          </Live>
        </group>
        <Log p={[1.55, 0.44, 1.15]} />
        {/* A low side branch: it bends when touched, and its bud opens into leaves. */}
        <Live move={(g, t) => { g.rotation.z = world.feel === 3 ? Math.sin(t * 5) * 0.05 : 0; }} p={[-0.8, 1.05, 0.1]}>
          <Limb a={[0, 0, 0]} b={[3.1, 0.62, 0.2]} r0={0.13} r1={0.045} c={BARK} />
          <Limb a={[2.85, 0.58, 0.2]} b={[3.42, 0.3, 0.38]} r0={0.04} r1={0.022} c={BARK} />
          {([[1.85, 0.86, 0.1, 0.3, 0], [2.45, 0.94, 0.2, 0.33, 2], [3.02, 0.84, 0.18, 0.26, 1], [2.2, 0.66, 0.3, 0.2, 1]] as const).map(([x, y, z, r, k]) => (
            <Clump key={x} p={[x, y, z]} s={r} c={shadesOf("#5FA544")[k]} />
          ))}
          <Glide p={[3.45, 0.27, 0.4]} s={world.feel === 4 ? 0.1 : 1}>
            <Piece d={["s", 0, 0, 0, 0.16, 0.26, 0.16, "#B9CF5A", 0, 0, -0.9]} />
          </Glide>
          <Glide p={[3.45, 0.27, 0.4]} s={world.feel === 4 ? 1 : 0.01}>
            {[-0.8, 0, 0.8].map((a) => <Piece key={a} d={["s", a * 0.2, 0.06, 0, 0.14, 0.4, 0.05, "#8CC34E", 0, 0, -a]} />)}
          </Glide>
        </Live>
        {PARTS1.map((p, i) => (
          <group key={i} position={p} {...press(() => patch({ feel: i + 1 }), ro)}>
            <Piece d={["s", 0, 0, 0.1, 0.36, 0.36, 0.12, "#FFFFFF"]} />
            <Tag text={`${i + 1}`} p={[0, 0, 0.17]} h={0.26} bg="#A84A08" fg="#FFFFFF" />
          </group>
        ))}
      </group>
    ),
    carry: {
      items: ["Bark", "Spine", "Branch", "Bud"].map((w, i) => ({ id: w, name: w, home: [-4.6 + (i % 2) * 1.3, 0.55 + Math.floor(i / 2) * 0.55, 1.4], node: <Tag text={w} p={[0, 0, 0]} h={0.42} bg="#FFE08A" /> })),
      spots: CARDS1.map((at, i) => ({ id: `n${i + 1}`, name: `Part ${i + 1}`, at, one: true, hit: [0.9, 0.9, 0.5] })),
      at: world.at,
      onPlace: (at) => patch({ at }),
    },
    controls: [1, 2, 3, 4].map((n) => (
      <Push key={n} on={world.feel === n} disabled={ro} onClick={() => patch({ feel: n })} icon={<Hand className={icon} />}>
        Touch {n}
      </Push>
    )),
  }),
});

/* ── 2: letter blocks that grow ───────────────────────────────── */

const WORDS2 = [["IPUMKPN", "PUMPKIN", "Pumpkin"], ["RPVIGAENE", "GRAPEVINE", "Grapevine"], ["HASINPC", "SPINACH", "Spinach"], ["OTCOTN", "COTTON", "Cotton"]];

export const Station2 = station<{ row: number; order: Record<string, number[]>; grown: number }>(2, {
  title: "Blocks that grow",
  goal: "Pick a box of letters. Tap two blocks to swap them until they spell a plant, then sow it and watch how it grows.",
  start: { row: 0, order: {}, grown: -1 },
  view: { target: [0, 1.3, 0] },
  ui: ({ world, ro, patch }) => {
    const [letters, word, plant] = WORDS2[world.row];
    const orders = world.order;
    const order = orders[`r${world.row}`] ?? plain(letters.length);
    const done = spelt(letters, order) === word;
    const grown = world.grown === world.row && done;
    return {
      scene: (
        <>
          <SwapRow key={world.row} letters={letters} order={order} disabled={ro} p={[0, 0.55, 2]} size={0.74} onOrder={(o) => patch({ order: { ...orders, [`r${world.row}`]: o }, grown: -1 })} />
          <Bed p={[0, 0, -0.6]} w={5} d={1.6} />
          <Piece d={["c", 0.5, 1.4, -0.7, 0.07, 2.4, 0.07, "#B98650"]} />
          {grown && <Seedling key={plant} name={plant} />}
        </>
      ),
      controls: (
        <>
          {WORDS2.map(([l], i) => (
            <Push key={l} on={world.row === i} disabled={ro} onClick={() => patch({ row: i, grown: -1 })}>
              {"ABCD"[i]}
            </Push>
          ))}
          <Push disabled={ro || !done || grown} onClick={() => patch({ grown: world.row })} icon={<Sprout className={icon} />}>
            {done ? "Sow this plant" : "Sow it when it spells a plant"}
          </Push>
        </>
      ),
    };
  },
});
/** Grows from a seed the moment it appears. */
function Seedling({ name }: { name: string }) {
  const t = React.useRef(0);
  return (
    <Live move={(_, __, dt) => { t.current = Math.min(1, t.current + dt * 0.35); }}>
      <Plant name={name} p={[0.5, TOP, -0.7]} scale={1.25} grow={() => t.current} stick />
    </Live>
  );
}

/* ── 3: four beds to test four sayings ────────────────────────── */

type W3 = { v: Record<string, 0 | 1>; push: number; saw: boolean };
export const Station3 = station<W3>(3, {
  title: "Four beds, four sayings",
  goal: "Let the years pass, push the plants and use the saw. Then mark each saying True or False.",
  start: { v: {}, push: 0, saw: false },
  judged: true,
  time: { end: 6, rate: 0.9, start: "Let the years pass", label: (t) => `year ${Math.floor(t) + 1}` },
  ui: ({ world, ro, patch, clock }) => ({
    scene: (
      <>
        <Bed p={[-3.6, 0, 0]} name="(i) Pea plant" />
        <Plant name="Pea" p={[-3.6, TOP, 0]} stick grow={() => Math.min(1, clock.t * 1.4 + 0.15)} />
        <Bed p={[-1.1, 0, 0]} w={2.3} name="(ii) Shrub and herb" />
        <Plant name="Shrub" p={[-1.6, TOP, 0]} push={world.push} scale={0.95} />
        <Plant name="Mint" p={[-0.55, TOP, 0]} push={world.push} scale={0.9} />
        <Bed p={[1.4, 0, 0]} name="(iii) Shrub" />
        <Plant name="Rose" p={[1.4, TOP, 0]} grow={() => Math.min(1, 0.25 + clock.t * 0.2)} scale={1.1} />
        {/* A saw bench. */}
        <group position={[3.8, 0, 0]}>
          <Piece d={["b", 0, 0.5, 0, 1.9, 0.12, 0.9, "#B87A45"]} />
          {[-0.8, 0.8].map((x) => <Piece key={x} d={["b", x, 0.22, 0, 0.14, 0.46, 0.8, "#8A5A34"]} />)}
          {world.saw ? <Thing name="Timber" p={[0, 0.56, 0]} scale={1.3} /> : <Thing name="Log" p={[0, 0.56, 0]} scale={1.3} />}
          <Tag text="(iv) Sheesham log" p={[0, 0.2, 0.55]} />
          <Plant name="Sheesham" p={[-0.5, 0, -2.2]} scale={0.8} />
          <Plant name="Pine" p={[0.8, 0, -2.2]} scale={0.8} />
        </group>
      </>
    ),
    controls: (
      <>
        <Push disabled={ro} onClick={() => patch({ push: world.push + 1 })} icon={<Hand className={icon} />}>Push both plants</Push>
        <Push on={world.saw} disabled={ro} onClick={() => patch({ saw: !world.saw })}>{world.saw ? "Bring a new log" : "Saw the log"}</Push>
      </>
    ),
  }),
});

/* ── 4: a pinch in the pot ────────────────────────────────────── */

const AROMA: Record<string, number> = { Cinnamon: 1, Coriander: 0.8, Cumin: 0.9, Almond: 0 };

function Swirl({ power, p }: { power: number; p: V3 }) {
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <Live key={i} p={p} move={(g, t) => {
          const u = (t * 0.35 + i / 9) % 1;
          g.position.set(p[0] + Math.sin(u * 7 + i) * 0.35 * (0.4 + u), p[1] + u * 1.9, p[2]);
          g.scale.setScalar(Math.max(0.001, power * Math.sin(u * Math.PI)));
        }}>
          <Halo size={0.9} color={i % 2 ? "#FF9D3B" : "#FFC35C"} power={0.9} />
          <Piece d={["s", 0, 0, 0, 0.14, 0.14, 0.14, i % 2 ? "#F08A24" : "#E9B23C"]} />
        </Live>
      ))}
    </>
  );
}

export const Station4 = station<{ at: Record<string, string> }>(4, {
  title: "A pinch in the dal",
  goal: "Drop a little of each one into the hot dal, one at a time. Which ones fill the garden with a strong smell and taste?",
  start: { at: {} },
  ui: ({ world, patch }) => {
    const inPot = Object.keys(world.at)[0];
    return {
      scene: (
        <>
          <Piece d={["b", 0, 0.5, 0.3, 9.4, 0.14, 1.7, "#D9A05F"]} />
          {[-4.3, 4.3].map((x) => <Piece key={x} d={["b", x, 0.22, 0.3, 0.18, 0.46, 1.4, "#A66F3F"]} />)}
          {/* Clay stove and pot. */}
          <group position={[0, 0.57, 0.2]}>
            <Piece d={["c", 0, 0.12, 0, 1.3, 0.24, 1.3, "#B4532F"]} />
            <Live move={(g, t) => g.scale.set(1, 1 + Math.sin(t * 9) * 0.15, 1)} p={[0, 0.2, 0.5]}>
              {[-0.25, 0, 0.25].map((x) => <Piece key={x} d={["k", x, 0.1, 0, 0.16, 0.3, 0.16, x ? "#F6A623" : "#F2611F"]} />)}
            </Live>
            <Piece d={["c", 0, 0.52, 0, 1.24, 0.6, 1.24, "#8A939C"]} />
            <Piece d={["c", 0, 0.83, 0, 1.34, 0.06, 1.34, "#AEB7BF"]} />
            <Live move={(g, t) => { g.rotation.y = t * 0.8; }} p={[0, 0.87, 0]}>
              <Piece d={["c", 0, 0, 0, 1.18, 0.02, 1.18, "#F0B93A"]} />
              {ring(6, 0.35, (x, z) => ["s", x, 0.02, z, 0.13, 0.05, 0.13, "#F7D372"]).map((d, i) => <Piece key={i} d={d} />)}
            </Live>
          </group>
          <Swirl p={[0, 1.5, 0.2]} power={inPot ? AROMA[inPot] : 0} />
        </>
      ),
      readout: <Meter label="Smell of the dal" value={!inPot ? "plain" : AROMA[inPot] ? "strong" : "still plain"} />,
      carry: {
        items: ["Cinnamon", "Almond", "Coriander", "Cumin"].map((n, i) => ({
          id: n, name: n, home: [[-3.8, -2.1, 2.1, 3.8][i], 0.57, 0.5] as V3,
          node: (
            <group>
              <Piece d={["c", 0, 0.05, 0, 0.95, 0.1, 0.95, "#FFFFFF"]} />
              <Thing name={n} p={[0, 0.08, 0]} />
              <Tag text={n} p={[0, 0.02, 0.72]} />
            </group>
          ),
        })),
        spots: [{ id: "pot", name: "Into the dal", at: [0, 1.5, 0.35], one: true, hit: [1.5, 1.4, 1.2] }],
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
    };
  },
});

/* ── 5: give each stem a push ─────────────────────────────────── */

const Q5 = ["Coriander", "Rice", "Spinach", "Cotton"];
export const Station5 = station<{ push: Record<string, number> }>(5, {
  title: "The push test",
  goal: "Give every plant a push and watch its stem. Which plant does not behave like the other three?",
  start: { push: {} },
  ui: ({ world, ro, patch }) => {
    const shove = (n: string) => patch({ push: { ...world.push, [n]: (world.push[n] ?? 0) + 1 } });
    return {
      scene: Q5.map((n, i) => (
        <group key={n} {...press(() => shove(n), ro)}>
          <Bed p={[FOUR[i], 0, 0]} name={n} />
          <Plant name={n} p={[FOUR[i], TOP, 0]} push={world.push[n] ?? 0} scale={1.45} />
          <Nudger p={[FOUR[i] - 0.75, 1, 0.1]} n={world.push[n] ?? 0} />
        </group>
      )),
      controls: Q5.map((n) => (
        <Push key={n} disabled={ro} onClick={() => shove(n)} icon={<Hand className={icon} />}>Push {n.toLowerCase()}</Push>
      )),
    };
  },
});
/** A gardening glove that leans in with each push. */
function Nudger({ p, n }: { p: V3; n: number }) {
  const t = React.useRef(9);
  const seen = React.useRef(n);
  return (
    <Live p={p} move={(g, _, dt) => {
      if (n !== seen.current) { seen.current = n; t.current = 0; }
      t.current += dt;
      const s = t.current;
      g.position.x = p[0] + (s < 0.35 ? s / 0.35 : s < 0.9 ? 1 : Math.max(0, 1 - (s - 0.9) * 2)) * 0.45;
      g.visible = s < 1.4;
    }}>
      <Piece d={["r", 0, 0, 0, 0.3, 0.3, 0.16, "#F2A03A"]} />
      {[0.1, 0, -0.1].map((y) => <Piece key={y} d={["h", 0.2, y, 0, 0.09, 0.24, 0.09, "#F2A03A", 0, 0, 1.57]} />)}
      <Piece d={["c", -0.2, 0, 0, 0.22, 0.14, 0.2, "#FFFFFF", 0, 0, 1.57]} />
    </Live>
  );
}

/* ── 6: cut across and press ──────────────────────────────────── */

const Q6 = ["Hibiscus", "Banana", "Mango", "Tea"];
function Slice({ name, pressed }: { name: string; pressed: boolean }) {
  const woody = isWoody(name);
  const rings = woody ? ["#7A4E2B", "#E0B27A", "#C98F52", "#E8C08A", "#C98F52", "#EACB98"] : ["#9DBB62", "#DCE8B0", "#C2D68A", "#EAF2C8", "#D0E09C", "#F6F9E2"];
  return (
    <group rotation={[0.55, 0, 0]}>
      <Glide s={1} p={[0, pressed && !woody ? -0.05 : 0, 0]}>
        {rings.map((c, i) => <Piece key={i} d={["c", 0, i * 0.008, 0, 1.1 - i * 0.18, 0.2, 1.1 - i * 0.18, c]} />)}
        {!woody && pressed && ring(7, 0.62, (x, z) => ["s", x, 0.02, z, 0.09, 0.09, 0.09, "#8FD0E8"]).map((d, i) => <Piece key={i} d={d} />)}
      </Glide>
      <Glide p={[0, pressed ? (woody ? 0.22 : 0.1) : 0.75, 0.05]} r={[0, 0, 0]} rate={8}>
        <Piece d={["h", 0, 0.24, 0, 0.26, 0.6, 0.26, "#D9A57C"]} />
        <Piece d={["s", 0, 0.12, 0.1, 0.16, 0.2, 0.08, "#F3D3BC"]} />
      </Glide>
    </group>
  );
}
export const Station6 = station<{ cut: string[]; press: boolean }>(6, {
  title: "Look inside the stems",
  goal: "Cut each stem across and look at the slice. Then press the slices with a thumb. Hard wood or soft and juicy?",
  start: { cut: [], press: false },
  ui: ({ world, ro, patch }) => ({
    scene: (
      <>
        {Q6.map((n, i) => (
          <group key={n}>
            <Plant name={n} p={[FOUR[i], 0, -2.2]} scale={n === "Mango" ? 1 : 1.25} />
            <Piece d={["c", FOUR[i], 0.28, 0.9, 1.5, 0.56, 1.5, "#C98F52"]} />
            <Tag text={n} p={[FOUR[i], 0.26, 1.7]} />
            <group position={[FOUR[i], 0.62, 0.9]}>
              {world.cut.includes(n) ? <Slice name={n} pressed={world.press} /> : <Piece d={["c", 0, 0.12, 0, 0.42, 1.2, 0.42, isWoody(n) ? "#7A4E2B" : "#9DBB62", 0, 0.3, 1.57]} />}
            </group>
          </group>
        ))}
      </>
    ),
    controls: (
      <>
        {Q6.map((n) => (
          <Push key={n} on={world.cut.includes(n)} disabled={ro || world.cut.includes(n)} onClick={() => patch({ cut: [...world.cut, n] })} icon={<Scissors className={icon} />}>Cut {n.toLowerCase()}</Push>
        ))}
        <Push on={world.press} disabled={ro || !world.cut.length} onClick={() => patch({ press: !world.press })} icon={<Hand className={icon} />}>Press the slices</Push>
      </>
    ),
  }),
});

/* ── 7: throw the hoop ────────────────────────────────────────── */

const SETS7: Record<string, { p: string[]; ring: number }> = {
  A: { p: ["Rose", "Mint", "Hibiscus"], ring: 1 },
  B: { p: ["Neem", "Mango", "Grapevine"], ring: 2 },
  C: { p: ["Watermelon", "Grapevine", "Money plant"], ring: 0 },
  D: { p: ["Coriander", "Spinach", "Tulsi"], ring: 1 },
};
const X3 = [-3, 0, 3];
export function Hoop() {
  return <Piece d={["t", 0, 0.05, 0, 1.75, 0.1, 1, "#D92D20", 1.5708]} />;
}
export const Station7 = station<{ g: string; push: number; hoop: Record<string, string> }>(7, {
  title: "Hoop the odd one",
  goal: "The hoop lies where the paper put it. Grow the three plants, push them, and move the hoop if you think another plant is the odd one.",
  start: { g: "A", push: 0, hoop: {} },
  time: seedDays,
  ui: ({ world, ro, patch, clock }) => {
    const set = SETS7[world.g];
    const on = world.hoop[world.g] ?? `h${set.ring}`;
    return {
      scene: (
        <>
          {set.p.map((n, i) => (
            <group key={world.g + n}>
              <Piece d={["c", X3[i], 0.03, 0, 2.3, 0.06, 1.9, "#7A5230"]} />
              <Plant name={n} p={[X3[i], 0.06, 0]} push={world.push} scale={["Neem", "Mango"].includes(n) ? 1.05 : 1.3} stick={n === "Grapevine" || n === "Money plant"} grow={() => 0.12 + clock.t * 0.88} />
              <Tag text={n} p={[X3[i], 0.2, 1.5]} h={0.32} />
            </group>
          ))}
        </>
      ),
      carry: {
        items: [{ id: "hoop", name: "Red hoop", home: [X3[set.ring], 0.05, 0.15], node: <Hoop /> }],
        spots: set.p.map((n, i) => ({ id: `h${i}`, name: n, at: [X3[i], 0.05, 0.15], hit: [2, 1.6, 1.2] })),
        at: { hoop: on },
        onPlace: (at) => patch({ hoop: { ...world.hoop, [world.g]: at.hoop ?? `h${set.ring}` } }),
      },
      controls: (
        <>
          {Object.keys(SETS7).map((g) => <Push key={g} on={world.g === g} disabled={ro} onClick={() => patch({ g })}>Group {g}</Push>)}
          <Push disabled={ro} onClick={() => patch({ push: world.push + 1 })} icon={<Hand className={icon} />}>Push all three</Push>
        </>
      ),
    };
  },
});

/* ── 8: a corner of the garden, day by day ────────────────────── */

type W8 = { v: Record<string, 0 | 1>; animals: boolean; sun: boolean };
export const Station8 = station<W8>(8, {
  title: "A corner left alone",
  goal: "Let the days pass. Try it with the animals away, then with the sun covered. Who really needs whom?",
  start: { v: {}, animals: true, sun: true },
  judged: true,
  time: { end: 10, rate: 1.3, start: "Let days pass", label: (t) => `day ${Math.floor(t) + 1}` },
  ui: ({ world, ro, patch, clock }) => {
    const live = () => (world.sun ? 0.45 + clock.t * 0.055 : Math.max(0.15, 0.5 - clock.t * 0.04));
    return {
      scene: (
        <>
          <Plant name="Tree" p={[-3.4, 0, -0.6]} scale={1.15} />
          <Piece d={["d", -3.05, 2.15, 0.35, 0.6, 0.3, 0.5, "#9C6B3A", 3.14]} />
          {world.animals && (
            <>
              <Live p={[-3.05, 2.3, 0.35]} move={(g, t) => { g.rotation.y = Math.sin(t) * 0.8; g.position.y = 2.3 + Math.abs(Math.sin(t * 3)) * 0.05; }}>
                <Piece d={["s", 0, 0, 0, 0.34, 0.26, 0.24, "#2E86AB"]} />
                <Piece d={["s", 0.15, 0.13, 0, 0.2, 0.2, 0.2, "#2E86AB"]} />
                <Piece d={["k", 0.28, 0.13, 0, 0.08, 0.12, 0.08, "#F6A623", 0, 0, -1.57]} />
              </Live>
              <Live p={[-1.9, 0.15, 0.9]} move={(g, t) => { g.position.x = -1.9 + Math.sin(t * 0.7) * 0.7; g.rotation.y = Math.cos(t * 0.7) > 0 ? 0 : 3.14; g.position.y = 0.17 + Math.abs(Math.sin(t * 4)) * 0.1; }}>
                <Piece d={["s", 0, 0, 0, 0.4, 0.28, 0.26, "#D8C3A5"]} />
                <Piece d={["s", 0.2, 0.14, 0, 0.22, 0.22, 0.2, "#D8C3A5"]} />
                {[-0.05, 0.05].map((z) => <Piece key={z} d={["s", 0.17, 0.32, z, 0.06, 0.24, 0.05, "#C9AE8A"]} />)}
              </Live>
            </>
          )}
          {/* A table with a vase and a string of flowers. */}
          <Piece d={["b", 0, 0.62, 0, 1.3, 0.09, 0.8, "#B87A45"]} />
          {[-0.55, 0.55].map((x) => <Piece key={x} d={["b", x, 0.3, 0, 0.09, 0.6, 0.6, "#8A5A34"]} />)}
          <Piece d={["c", 0, 0.84, 0, 0.26, 0.36, 0.26, "#4F9DDE"]} />
          <Plant name="Mustard" p={[0, 0.98, 0]} scale={0.55} />
          {[-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((x, i) => <Piece key={x} d={["s", x, 0.56 - 0.12 * Math.cos(x * 3), 0.44, 0.15, 0.15, 0.1, i % 2 ? "#F6A623" : "#F2611F"]} />)}
          {/* A bed where fallen leaves rot down. */}
          <Bed p={[3.3, 0, 0]} w={3} d={1.5} />
          <Plant name="Mint" p={[2.7, TOP, 0]} grow={live} scale={1.5} />
          <Plant name="Spinach" p={[3.9, TOP, 0]} grow={live} scale={1.6} />
          {Array.from({ length: 12 }, (_, i) => (
            <Live key={i} p={[2.1 + i * 0.22, TOP + 0.05, 0.25 + (i % 3) * 0.12]} move={(g) => g.scale.setScalar(Math.max(0.01, 1 - clock.t / 9))}>
              <Piece d={["s", 0, 0, 0, 0.24, 0.03, 0.14, i % 2 ? "#C98A2B" : "#A8641F", 0, i, 0]} />
            </Live>
          ))}
          <Live p={[3.3, TOP + 0.005, 0]} move={(g) => g.scale.set(1, 1, Math.max(0.01, clock.t / 10))}>
            <Piece d={["b", 0, 0, 0, 2.8, 0.03, 1.3, "#33200F"]} />
          </Live>
          <Glide p={[3.3, world.sun ? 5.5 : 2.5, 0]} rate={3}>
            <Piece d={["b", 0, 0, 0, 3.6, 0.08, 2, "#5B6B7A"]} />
          </Glide>
        </>
      ),
      controls: (
        <>
          <Push on={world.animals} disabled={ro} onClick={() => patch({ animals: !world.animals })}>{world.animals ? "Animals are here" : "Animals are away"}</Push>
          <Push on={world.sun} disabled={ro} onClick={() => patch({ sun: !world.sun })} icon={<Sun className={icon} />}>{world.sun ? "Sun on the bed" : "Bed is covered"}</Push>
        </>
      ),
    };
  },
});

/* ── 9: where was it before? ──────────────────────────────────── */

const drops = (c: string): Solid[] => [["s", 0.24, 0.6, 0.2, 0.14, 0.2, 0.12, c], ["s", 0.27, 0.36, 0.2, 0.12, 0.16, 0.1, c]];
const TRUNK: Solid[] = [["c", 0, 0.6, 0, 0.55, 1.2, 0.55, "#8A5A34"]];
/** The step just before each item. */
const BEFORE: Record<string, Solid[]> = {
  Cheese: [["c", 0, 0.3, 0, 0.6, 0.6, 0.6, "#AEB7BF"], ["c", 0, 0.61, 0, 0.52, 0.02, 0.52, "#FFFFFF"]],
  Butter: [["c", 0, 0.35, 0, 0.6, 0.7, 0.6, "#B4532F"], ["c", 0, 0.71, 0, 0.44, 0.02, 0.44, "#FFFDF4"], ["c", 0, 1, 0, 0.06, 0.9, 0.06, "#8A5A34"]],
  Ghee: [["c", 0, 0.12, 0, 1, 0.16, 1, "#5B6470"], ["r", 0, 0.26, 0, 0.4, 0.16, 0.26, "#FBE58A"], ["c", 0.7, 0.14, 0, 0.6, 0.08, 0.1, "#2B3A4A"]],
  Honey: [["s", 0, 0.75, 0, 0.42, 0.28, 0.28, "#F2B61F"], ["s", -0.02, 0.75, 0, 0.1, 0.29, 0.29, "#33270F"], ["s", 0.12, 0.75, 0, 0.08, 0.27, 0.27, "#33270F"], ["s", -0.02, 0.95, 0.12, 0.2, 0.28, 0.04, "#E8F4FB", 0.4], ["s", 0, 0.32, 0, 0.8, 0.3, 0.7, "#D98E1F"], ["s", 0, 0.12, 0, 0.6, 0.3, 0.5, "#C97B12"]],
  Oil: [["k", 0, 0.7, 0, 0.8, 0.6, 0.8, "#8A939C", 3.1416], ["c", 0, 0.32, 0, 0.26, 0.3, 0.26, "#8A939C"], ...heap9("#2B2622")],
  Medicines: [["c", 0, 0.22, 0, 0.6, 0.44, 0.6, "#9AA3AD"], ["h", 0.18, 0.6, 0, 0.13, 0.7, 0.13, "#C9CFD6", 0, 0, -0.4], ["s", -0.1, 0.46, 0.1, 0.36, 0.05, 0.18, "#4F9C48", 0, 0.5, 0.2], ["s", 0.08, 0.47, -0.08, 0.32, 0.05, 0.16, "#6DB04A", 0, -0.6, 0]],
  Timber: [["c", 0, 0.24, 0, 0.46, 1.1, 0.46, "#8A5A34", 0, 0, 1.5708], ["c", 0.56, 0.24, 0, 0.4, 0.02, 0.4, "#E0B27A", 0, 0, 1.5708]],
  Rubber: [...TRUNK, ["b", 0, 0.75, 0.28, 0.5, 0.05, 0.04, "#FFFFFF", 0, 0, -0.5], ["c", 0.16, 0.3, 0.38, 0.24, 0.2, 0.24, "#33270F"], ["c", 0.16, 0.41, 0.38, 0.2, 0.01, 0.2, "#FFFFFF"], ...drops("#FFFFFF")],
  Perfume: ring(7, 0.2, (x, z, i): Solid => ["s", x, 0.2 + (i % 3) * 0.08, z, 0.3, 0.1, 0.22, i % 2 ? "#F06292" : "#E0315A", 0.3, i, 0.2]),
  Gum: [...TRUNK, ...drops("#E7A93A"), ["s", -0.16, 0.8, 0.24, 0.16, 0.22, 0.1, "#E7A93A"]],
};
function heap9(c: string): Solid[] {
  return Array.from({ length: 9 }, (_, i): Solid => ["s", Math.cos(i * 2.4) * 0.22, 0.98 + (i % 2) * 0.05, Math.sin(i * 2.4) * 0.2, 0.13, 0.09, 0.09, c]);
}
export const Station9 = station<{ at: Record<string, string> }>(9, {
  title: "One step back in time",
  goal: "Put a thing on the round stand to see what it was made from. Think about where that came from, then load it on a cart.",
  start: { at: {} },
  view: { position: [0, 3.2, 11.6], target: [0, 1.5, 0] },
  ui: ({ world, patch }) => {
    const seen = Object.keys(world.at).find((k) => world.at[k] === "stand");
    const count = (s: string) => Object.values(world.at).filter((x) => x === s).length;
    return {
      scene: (
        <>
          <Piece d={["b", 0, 2.2, -1.5, 8.6, 0.12, 0.8, "#B87A45"]} />
          <Piece d={["b", 0, 3.05, -1.7, 8.6, 0.12, 0.8, "#B87A45"]} />
          {[-4.2, 4.2].map((x) => <Piece key={x} d={["b", x, 1.7, -1.7, 0.16, 3.4, 0.3, "#8A5A34"]} />)}
          <Piece d={["c", -0.75, 0.2, 0.9, 1.3, 0.4, 1.3, "#F2D08A"]} />
          <Piece d={["c", 1, 0.2, 0.9, 1.5, 0.4, 1.5, "#FFFFFF"]} />
          <Tag text="Now" p={[-0.75, 0.2, 1.58]} />
          <Tag text="One step before" p={[1, 0.2, 1.68]} />
          {seen && <Glide key={seen} p={[1, 0.42, 0.9]}><Thing solids={BEFORE[seen]} /></Glide>}
          <Basket p={[-3.6, 0, 0.9]} w={3} d={1.3} name={`From plants: ${count("plants")}`} c="#8FBF5A" />
          <Basket p={[3.8, 0, 0.9]} w={3} d={1.3} name={`From animals: ${count("animals")}`} c="#D98E5A" />
        </>
      ),
      carry: {
        items: Object.keys(BEFORE).sort().map((n, i) => ({ id: n, name: n, home: [-3.6 + (i % 5) * 1.8, i < 5 ? 3.11 : 2.26, i < 5 ? -1.6 : -1.4] as V3, node: <><Thing name={n} scale={0.85} /><Tag text={n} p={[0, 0.06, 0.5]} h={0.24} /></> })),
        spots: [
          { id: "plants", name: "Cart for plants", at: [-3.6, 0.12, 0.75], cols: 4, gap: 0.68, row: [0, 0.42, -0.2], hit: [3, 1.4, 1.2] },
          { id: "stand", name: "Round stand", at: [-0.75, 0.42, 0.9], one: true, hit: [1.3, 1.4, 1.2] },
          { id: "animals", name: "Cart for animals", at: [3.8, 0.12, 0.75], cols: 4, gap: 0.68, row: [0, 0.42, -0.2], hit: [3, 1.4, 1.2] },
        ],
        at: world.at,
        onPlace: (at) => patch({ at }),
      },
    };
  },
});

/* ── 10: twin plots ───────────────────────────────────────────── */

const PAIRS: Record<string, [string, string]> = { A: ["Coriander", "Watermelon"], B: ["Tulsi", "Pea"], C: ["Rose", "Bottle gourd"], D: ["Lotus", "Grapevine"] };
export const Station10 = station<{ pair: string; push: number }>(10, {
  title: "Twin plots",
  goal: "The left plot has the two plants from the box. Try each pair in the right plot, grow them and push them. Which pair grows in the same two ways?",
  start: { pair: "A", push: 0 },
  time: seedDays,
  ui: ({ world, ro, patch, clock }) => {
    const plot = (names: [string, string], x: number, name: string) => (
      <group key={name}>
        <Bed p={[x, 0, 0]} w={4.6} d={1.9} name={name} />
        {names.map((n, i) => (
          <group key={n}>
            {n === "Lotus" && <Piece d={["c", x - 1.2, TOP + 0.02, 0, 1.9, 0.04, 1.6, "#5BB7E0"]} />}
            <Plant name={n} p={[x + (i ? 1.05 : -1.2), TOP, 0]} push={world.push} scale={1.4} grow={() => 0.1 + clock.t * 0.9} stick={i === 1} />
            {names === PAIRS[world.pair] && <Tag text={n} p={[x + (i ? 1.05 : -1.2), 0.42, 1]} h={0.24} />}
          </group>
        ))}
      </group>
    );
    return {
      scene: (
        <>
          {plot(["Rice", "Pumpkin"], -2.7, "Plants in the box")}
          {plot(PAIRS[world.pair], 2.7, `Pair ${world.pair}`)}
        </>
      ),
      controls: (
        <>
          {Object.keys(PAIRS).map((k) => <Push key={k} on={world.pair === k} disabled={ro} onClick={() => patch({ pair: k })} icon={<Leaf className={icon} />}>Pair {k}</Push>)}
          <Push disabled={ro} onClick={() => patch({ push: world.push + 1 })} icon={<RotateCw className={icon} />}>Push them all</Push>
        </>
      ),
    };
  },
});
