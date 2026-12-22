"use client";

import React from "react";
import { Live, Swell, span } from "../world/make";
import { Halo, type V3 } from "../world/parts";
import { Piece, Tag } from "../world/things";
import type { Demo } from "./demos";

/**
 * More small experiments, in the same style as demos.tsx. Each one shows what happens when
 * the student tries something; it never says which option is right.
 */

const at = (n: number, i: number, gap = 9 / n) => (i - (n - 1) / 2) * Math.min(2.6, gap);
const jit = (i: number) => Math.sin(i * 12.9898) * 0.5;
const bench = <Piece d={["r", 0, 0.12, 0, 10.6, 0.24, 1.9, "#FFFFFF"]} />;
const Flame = ({ p, s = 1 }: { p: V3; s?: number }) => (
  <Live p={p} move={(g, k) => g.scale.set(s, s * (1 + Math.sin(k * 11) * 0.12), s)}>
    <Piece d={["k", 0, 0.25, 0, 0.42, 0.6, 0.42, "#FF9F1C"]} />
    <Piece d={["k", 0, 0.18, 0.05, 0.24, 0.38, 0.34, "#FFE066"]} />
  </Live>
);
const Bar = ({ len = 2 }: { len?: number }) => (
  <>
    <Piece d={["b", -len / 4, 0, 0, len / 2, 0.36, 0.5, "#D92D20"]} />
    <Piece d={["b", len / 4, 0, 0, len / 2, 0.36, 0.5, "#2E6BD6"]} />
  </>
);

/* ── separating mixtures ── */

/**
 * Part flags: m pulled by a magnet, b big pieces, l light (blows away), d dissolved,
 * s settles at the bottom, f floats as a top layer, w water, x mixed right through the water.
 */
export type Part = [name: string, colour: string, flags: string];
export type Way = "Magnet" | "Sieve" | "Winnow" | "Pick by hand" | "Filter" | "Settle and pour" | "Heat";

/** Which parts one step takes out of what is still in the bowl. */
export function takes(way: Way, parts: Part[], left: number[]): number[] {
  const has = (i: number, f: string) => [...f].some((c) => parts[i][2].includes(c));
  const L = (f: string) => left.filter((i) => has(i, f));
  const wet = L("w").length > 0;
  switch (way) {
    case "Magnet": return L("m");
    case "Sieve": case "Pick by hand": return L("b");
    case "Winnow": return L("l");
    case "Filter": return wet ? L("smbl") : [];
    case "Settle and pour": return L("f").length ? L("f") : wet && L("smb").length ? L("wd") : [];
    case "Heat": return L("w");
  }
}

/** Run each chosen list of steps on every bowl. Taken-out parts move to that step's dish. */
export function separate(mixes: [string, Part[]][], ways: Way[][], goal: string): Demo {
  const one = mixes.length === 1, B = one ? 1.4 : 1;
  const plans = ways.map((steps) =>
    mixes.map(([, parts]) => {
      let left = parts.map((_, i) => i);
      const out: number[] = parts.map(() => -1);
      steps.forEach((s, j) => {
        const got = takes(s, parts, left);
        got.forEach((i) => (out[i] = j));
        left = left.filter((i) => !got.includes(i));
      });
      return out;
    }),
  );
  return {
    goal, start: "Do the steps", modes: ways.map((w) => w.join(" → ")),
    scene: (t, m) => {
      const steps = ways[m], n = steps.length;
      const win = (j: number) => [j / n, (j + 1) / n] as const;
      return (
        <>
          {bench}
          {mixes.map(([name, parts], i) => {
            const bx = one ? -2.6 : at(mixes.length, i, 2.6), out = plans[m][i];
            const dish = (j: number): V3 => (one ? [0.4 + j * 1.75, 0.3, 0.3] : [bx + 0.15, 0.3, 1.05 - j * 0.05]);
            const gone = (k: number) => (out[k] < 0 ? 0 : span(t(), win(out[k])[0] + 0.35 / n, win(out[k])[1] - 0.1 / n));
            const wet = (k: number) => parts[k][2].includes("w");
            const water = parts.findIndex((p, k) => wet(k));
            const dry = () => (water < 0 ? 1 : gone(water));
            return (
              <group key={`${m}${name}`}>
                <group position={[bx, 0.24, 0]} scale={B}>
                  <Piece d={["g", 0, 0.5, 0, 1.6, 1, 1.4, "#DDEFF8"]} />
                  <Piece d={["c", 0, 0.03, 0, 1.6, 0.06, 1.4, "#E9F2F7"]} />
                  {parts.map(([pn, c, f], k) =>
                    f.includes("w") || f.includes("f") || f.includes("x") ? (
                      <Live key={pn} move={(g) => { const u = Math.max(0.001, 1 - gone(k)); g.scale.set(1, u, 1); if (f.includes("f") && water >= 0) g.position.y = -dry() * 0.5; }}>
                        <Piece d={["c", 0, f.includes("f") ? 0.62 : 0.3, 0, 1.45, f.includes("f") ? 0.12 : 0.55, 1.28, c]} />
                      </Live>
                    ) : (
                      Array.from({ length: f.includes("b") ? 7 : 11 }, (_, q) => {
                        const a = q * 2.4 + k, r = 0.12 + ((q * 7 + k) % 9) * 0.06, y = f.includes("l") || f.includes("f") ? 0.62 : 0.12 + ((q + k) % 4) * 0.07;
                        const home: V3 = [Math.cos(a) * r, y, Math.sin(a) * r * 0.8];
                        return (
                          <Live key={`${pn}${q}`} move={(g) => {
                            // Picking by hand takes the pieces one at a time.
                            const w0 = out[k] < 0 ? [0, 0] : win(out[k]), slow = out[k] >= 0 && steps[out[k]] === "Pick by hand";
                            const u = slow ? span(t(), w0[0] + ((q + 1) / 9) * (w0[1] - w0[0]) * 0.85, w0[0] + ((q + 1.6) / 9) * (w0[1] - w0[0]) * 0.85) : gone(k), d = dish(out[k] < 0 ? 0 : out[k]);
                            const tx = (d[0] - bx) / B + jit(q) * 0.35, tz = d[2] / B + jit(q + 3) * 0.25;
                            g.position.set(home[0] + (tx - home[0]) * u, home[1] + Math.sin(u * Math.PI) * 1.4 + (0.12 - home[1]) * u, home[2] + (tz - home[2]) * u);
                            g.visible = !f.includes("d") || dry() > 0.6 || (u > 0 && u < 1);
                            if (f.includes("d")) g.scale.setScalar(u > 0.98 ? 0.001 : Math.max(0.001, span(dry(), 0.5, 1)));
                          }}>
                            <Piece d={f.includes("b") ? ["r", 0, 0, 0, 0.22, 0.16, 0.18, c] : ["s", 0, 0, 0, 0.11, 0.1, 0.11, c]} />
                          </Live>
                        );
                      })
                    ),
                  )}
                  {steps.map((s, j) => (
                    <Live key={`${s}${j}`} move={(g, k) => {
                      const u = span(t(), win(j)[0], win(j)[1]);
                      g.visible = u > 0 && u < 1;
                      if (s === "Magnet") g.position.set(0, 2.1 - Math.sin(u * Math.PI) * 1.1, 0);
                      if (s === "Sieve") g.position.set(Math.sin(k * 25) * 0.08, 1.25, 0);
                      if (s === "Winnow") g.rotation.x = k * 12;
                      if (s === "Pick by hand") g.position.set(Math.sin(u * 18) * 0.4, 1.3 + Math.abs(Math.sin(u * 18)) * 0.4, 0.2);
                    }}>
                      {s === "Magnet" && <Bar len={1.6} />}
                      {s === "Sieve" && <><Piece d={["t", 0, 0, 0, 1.6, 0.1, 1, "#8A6243", 1.5708]} /><Piece d={["c", 0, 0, 0, 1.55, 0.02, 1.55, "#B8C2CC"]} /></>}
                      {s === "Winnow" && <group position={[-1.2, 0.7, 0]}>{[0, 1, 2].map((q) => <Piece key={q} d={["b", 0, Math.cos(q * 2.1) * 0.3, Math.sin(q * 2.1) * 0.3, 0.05, 0.55, 0.22, "#2E86AB", -q * 2.1]} />)}</group>}
                      {s === "Pick by hand" && <><Piece d={["s", 0, 0, 0, 0.42, 0.3, 0.36, "#D9A07B"]} />{[-0.12, 0, 0.12].map((x) => <Piece key={x} d={["h", x, -0.22, 0, 0.08, 0.3, 0.08, "#D9A07B"]} />)}</>}
                      {s === "Heat" && <Flame p={[0, -0.25, 0]} />}
                    </Live>
                  ))}
                  {steps.includes("Heat") && Array.from({ length: 6 }, (_, q) => (
                    <Live key={`st${q}`} move={(g, k) => { const j = steps.indexOf("Heat"), u = (k * 0.5 + q / 6) % 1; g.visible = t() > win(j)[0] && t() < win(j)[1] && water >= 0 && gone(water) < 1 && out[water] === j; g.position.set(jit(q) * 0.7, 1.1 + u * 1.2, 0); g.scale.setScalar(0.4 + u); }}>
                      <mesh><sphereGeometry args={[0.14, 10, 8]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} /></mesh>
                    </Live>
                  ))}
                  <Tag text={name} p={[0, -0.1, one ? 0.85 : 1.55]} h={one ? 0.2 : 0.26} />
                </group>
                {steps.map((s, j) => {
                  const d = dish(j), poured = parts.map((_, k) => k).filter((k) => out[k] === j && /[wfx]/.test(parts[k][2]) && s !== "Heat");
                  return (
                    <group key={`d${j}`} position={[d[0], 0.24, d[2]]}>
                      <Piece d={["c", 0, 0.06, 0, one ? 1.3 : 0.9, 0.1, one ? 1 : 0.5, "#F4F7FA"]} />
                      {poured.map((k) => <Swell key={k} up p={[0, 0.1, 0]} by={() => gone(k)}><Piece d={["c", 0, 0.08, 0, one ? 1.1 : 0.75, 0.16, one ? 0.85 : 0.4, parts[k][1]]} /></Swell>)}
                      {one && <Tag text={`${j + 1}. ${s}`} p={[0, -0.12, 0.7]} h={0.24} bg="#FFF6D6" />}
                    </group>
                  );
                })}
              </group>
            );
          })}
        </>
      );
    },
  };
}

/* ── material tests ── */

/** Drag each sample across an upright glass pane: [name, colour, leaves a scratch?]. */
export const scratch = (items: [string, string, 0 | 1][], goal = "Drag each piece firmly across its glass pane. Look at the glass and at the tip of the piece."): Demo => ({
  goal, start: "Drag them across",
  scene: (t) => (
    <>
      <Piece d={["r", 0, 1.7, -0.5, 10, 3.2, 0.1, "#24344A"]} />
      {items.map(([n, c, hard], i) => {
        const y = 2.45 - i * 1.25;
        return (
          <group key={n} position={[0.3, y, 0]}>
            <mesh scale={[7.8, 0.95, 0.08]}><boxGeometry /><meshPhysicalMaterial color="#BFE6F7" transparent opacity={0.45} roughness={0.05} /></mesh>
            <Piece d={["b", 0, 0.5, 0, 7.9, 0.06, 0.12, "#8FA3B5"]} /><Piece d={["b", 0, -0.5, 0, 7.9, 0.06, 0.12, "#8FA3B5"]} />
            <Live p={[-3.6, 0, 0.05]} move={(g) => { g.scale.x = Math.max(0.001, hard ? span(t(), 0.05, 0.9) * 7.2 : 0.001); g.position.x = -3.6 + g.scale.x / 2; }}><Piece d={["b", 0, 0, 0, 1, 0.05, 0.02, "#FFFFFF"]} /></Live>
            {!hard && Array.from({ length: 12 }, (_, k) => <Live key={k} move={(g) => { g.visible = t() > k / 13; }}><Piece d={["s", -3.4 + k * 0.6, -0.42 - (k % 3) * 0.03, 0.1, 0.09, 0.06, 0.06, c]} /></Live>)}
            <Live move={(g, s) => { const u = span(t(), 0.05, 0.9); g.position.set(-3.6 + u * 7.2, 0.18 + (u > 0 && u < 1 ? Math.sin(s * 30) * 0.02 : 0), 0.32); }}>
              <Piece d={["r", 0, 0.12, 0, 0.55, 0.45, 0.45, c]} /><Piece d={["k", 0, -0.22, 0, 0.3, 0.3, 0.3, c, 3.1416]} /><Piece d={["s", 0.05, 0.2, 0.2, 0.36, 0.28, 0.28, "#D9A07B"]} />
            </Live>
            <Tag text={n} p={[-4.55, 0, 0.3]} h={0.3} />
          </group>
        );
      })}
    </>
  ),
});

/** Lower each block into water and lift it out: [name, colour, takes in water?]. */
export const soak = (items: [string, string, 0 | 1][], goal = "Lower each block into its glass of water, then lift it out. Watch the water level and the block."): Demo => ({
  goal, start: "Dip them",
  scene: (t) => (
    <>
      {bench}
      {items.map(([n, c, holes], i) => {
        const down = () => span(t(), 0, 0.3) * (1 - span(t(), 0.65, 0.85)), drunk = () => (holes ? span(t(), 0.25, 0.6) : 0);
        return (
          <group key={n} position={[at(items.length, i), 0.24, 0]}>
            <Piece d={["g", 0, 0.8, 0, 1.5, 1.6, 1.3, "#DDEFF8"]} />
            <Live move={(g) => g.scale.set(1, Math.max(0.05, 1 - drunk() * 0.45), 1)}><Piece d={["c", 0, 0.5, 0, 1.4, 1, 1.2, "#6CC4EA"]} /></Live>
            <Live move={(g) => { g.position.y = 2.4 - down() * 1.75; }}>
              <Piece d={["r", 0, 0, 0, 0.9, 0.6, 0.7, c]} />
              {!!holes && Array.from({ length: 8 }, (_, k) => <Piece key={k} d={["s", -0.3 + (k % 4) * 0.2, -0.15 + Math.floor(k / 4) * 0.3, 0.36, 0.09, 0.09, 0.03, "#00000033"]} />)}
              <Live move={(g) => { g.visible = !!holes && drunk() > 0.5; }}><Piece d={["r", 0, 0, 0.01, 0.92, 0.62, 0.72, "#2E7FB8"]} /></Live>
            </Live>
            {!!holes && [0, 1, 2].map((k) => <Live key={k} move={(g, s) => { const u = ((s * 1.3 + k / 3) % 1); g.visible = t() > 0.85; g.position.set(jit(k) * 0.5, 2.05 - u * 0.9, 0); }}><Piece d={["s", 0, 0, 0, 0.1, 0.15, 0.1, "#2E9BD6"]} /></Live>)}
            <Tag text={n} p={[0, 0.06, 1]} h={0.28} />
          </group>
        );
      })}
    </>
  ),
});

/* ── magnets ── */

function Dial({ turn }: { turn: () => number }) {
  return (
    <group rotation={[-1.1, 0, 0]}>
      <Piece d={["c", 0, 0, 0, 0.9, 0.12, 0.9, "#D9A441"]} /><Piece d={["c", 0, 0.07, 0, 0.78, 0.04, 0.78, "#FFFFFF"]} />
      <Live p={[0, 0.12, 0]} move={(g, _, dt) => { g.rotation.y += (turn() - g.rotation.y) * Math.min(1, dt * 5); }}>
        <Piece d={["k", 0, 0, -0.17, 0.12, 0.34, 0.05, "#D92D20", -1.5708]} /><Piece d={["k", 0, 0, 0.17, 0.12, 0.34, 0.05, "#2E6BD6", 1.5708]} />
      </Live>
    </group>
  );
}

/** Sweep a tool over the ground where a magnet is buried. */
export const detect = (tools: ("Thermometer" | "Compass" | "Stethoscope" | "Measuring tape")[]): Demo => ({
  goal: "A magnet is buried somewhere under the sand. Sweep each tool slowly across the ground and watch it.", start: "Sweep", modes: tools,
  scene: (t, m) => {
    const x = () => -4 + t() * 8, near = () => Math.max(0, 1 - Math.abs(x() - 1.3) / 1.6);
    const tool = tools[m];
    return (
      <>
        <Piece d={["b", 0, 0.3, 0, 10.6, 0.6, 2, "#E4C48D"]} />
        {Array.from({ length: 14 }, (_, k) => <Piece key={k} d={["s", -4.8 + k * 0.75, 0.6, jit(k) * 1.4, 0.4, 0.12, 0.3, "#D6B077"]} />)}
        <Live p={[0, 1.1, 0.2]} move={(g) => { g.position.x = x(); }}>
          <Piece d={["c", 0, 0.9, 0, 0.06, 1.6, 0.06, "#5B6B7A"]} />
          {tool === "Compass" && <Dial turn={() => near() * 2.6} />}
          {tool === "Thermometer" && <><Piece d={["r", 0, 0.1, 0, 0.3, 1.1, 0.1, "#FFFFFF"]} /><Piece d={["s", 0, -0.42, 0.06, 0.18, 0.18, 0.1, "#E2483D"]} /><Piece d={["b", 0, -0.05, 0.06, 0.06, 0.65, 0.03, "#E2483D"]} /></>}
          {tool === "Stethoscope" && <><Piece d={["c", 0, -0.1, 0, 0.42, 0.12, 0.42, "#B8C2CC"]} /><Piece d={["t", 0, 0.45, 0, 0.6, 0.05, 1, "#38424D", 1.5708]} /></>}
          {tool === "Measuring tape" && <><Piece d={["r", 0, 0, 0, 0.5, 0.5, 0.25, "#F2C230"]} /><Live move={(g) => { g.scale.x = 0.2 + t() * 3; }}><Piece d={["b", -0.5, -0.2, 0, 1, 0.05, 0.2, "#FFE680"]} /></Live></>}
        </Live>
        <Tag text={tool} p={[-4.2, 2.9, 0.3]} h={0.3} />
      </>
    );
  },
});

/** A compass rides along a row of things: [name, colour, has a magnet inside?]. */
export const scan = (items: [string, string, 0 | 1][], goal = "Roll the compass slowly past each thing. Watch the needle as it goes by."): Demo => ({
  goal, start: "Roll the compass",
  scene: (t) => {
    const x = () => -4.6 + t() * 9.2, xs = items.map((_, i) => at(items.length, i));
    const pull = () => items.reduce((a, [, , mag], i) => a + (mag ? Math.max(0, 1 - Math.abs(x() - xs[i]) / 1.1) : 0), 0);
    return (
      <>
        {bench}
        {items.map(([n, c], i) => (
          <group key={n} position={[xs[i], 0.24, -0.35]}>
            <Piece d={["r", 0, 0.65, 0, 1.6, 1.3, 0.9, c]} />
            <Tag text={n} p={[0, 1.55, 0.2]} h={0.26} />
          </group>
        ))}
        <Live p={[0, 0.55, 0.75]} move={(g) => { g.position.x = x(); }}><Dial turn={() => Math.min(1, pull()) * 2.4} /></Live>
      </>
    );
  },
});

/** Pins left hanging on a magnet as the years pass. */
export const keeper = (): Demo => ({
  goal: "Store the magnets two ways and let the years pass. Count the pins each one can still hold.", start: "Let the years pass", modes: ["Pair stored with keepers", "Pair stored loose"],
  scene: (t, m) => (
    <>
      {bench}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.8, 2.7, 0]}>
          <Piece d={["b", 0, 0, 0, 0.4, 0.4, 0.4, "#8A6243"]} />
          <group position={[0, -0.45, 0]}><Bar len={2.4} /></group>
          {m === 0 && [-1, 1].map((e) => <Piece key={e} d={["b", e * 1.35, -0.45, 0, 0.22, 0.5, 0.55, "#8794A1"]} />)}
          {Array.from({ length: 10 }, (_, k) => (
            <Live key={`${m}${k}`} move={(g) => { const lost = m === 1 && k > 2 && t() > 0.1 + k * 0.08; g.position.set((k % 2 ? 1 : -1) * (0.8 + (k % 3) * 0.12), lost ? -2.4 : -0.85 - Math.floor(k / 2) * 0.08, 0.2); g.rotation.z = lost ? 1.5708 : 0; }}>
              <Piece d={["c", 0, 0, 0, 0.04, 0.5, 0.04, "#A7B2BC"]} />
            </Live>
          ))}
        </group>
      ))}
      <Tag text={m === 0 ? "soft iron keepers across the ends" : "no keepers"} p={[0, 0.5, 1]} h={0.28} />
    </>
  ),
});

/** Dip a magnet in a tray of pins and lift it out. */
export const pins = (shape: "bar" | "horseshoe"): Demo => ({
  goal: "Push the magnet into the tray of pins, then lift it slowly. Where do the pins hang on?", start: "Dip and lift",
  scene: (t) => {
    const lift = () => span(t(), 0, 0.3) * (1 - span(t(), 0.35, 0.8));
    const spots: V3[] = shape === "bar"
      ? Array.from({ length: 26 }, (_, k) => { const e = k < 22 ? (k % 2 ? 1 : -1) : 0; return [e ? e * (1.05 + (k % 5) * 0.05) : -0.3 + (k - 22) * 0.2, -0.3 - (k % 4) * 0.12, jit(k) * 0.3]; })
      : Array.from({ length: 24 }, (_, k) => { const e = k % 2 ? 1 : -1; return [e * (0.75 + jit(k) * 0.15), k < 21 ? -1.55 - (k % 4) * 0.12 : -0.3, jit(k + 2) * 0.3]; });
    return (
      <>
        {bench}
        <Piece d={["r", 0, 0.35, 0, 4.4, 0.25, 1.6, "#5B6B7A"]} />
        <Live move={(g) => { g.position.y = (shape === "bar" ? 2.4 : 2.7) - lift() * (shape === "bar" ? 1.7 : 1.95); }}>
          {shape === "bar" ? <Bar len={2.4} /> : (
            <>
              <Piece d={["t", 0, 0, 0, 1.5, 0.4, 1, "#6E7780"]} />
              <Piece d={["b", -0.75, -0.65, 0, 0.4, 1.3, 0.4, "#D92D20"]} /><Piece d={["b", 0.75, -0.65, 0, 0.4, 1.3, 0.4, "#2E6BD6"]} />
            </>
          )}
          {spots.map((p, k) => <Live key={k} move={(g) => { const stuck = t() > 0.3; g.visible = stuck; g.position.set(p[0], p[1], p[2]); }}><Piece d={["c", 0, 0, 0, 0.04, 0.32, 0.04, "#A7B2BC", 0, 0, jit(k)]} /></Live>)}
        </Live>
        {Array.from({ length: 30 }, (_, k) => <Live key={k} move={(g) => { g.visible = t() < 0.3 || k > 22; }}><Piece d={["c", -1.9 + (k % 10) * 0.42, 0.52, -0.5 + Math.floor(k / 10) * 0.45, 0.04, 0.32, 0.04, "#A7B2BC", 1.5708, 0, k]} /></Live>)}
      </>
    );
  },
});

/** An old picture-tube TV with a strong magnet brought near. */
export const tv = (): Demo => ({
  goal: "Switch on the old TV, then bring the strong magnet up to the screen. Watch the picture.", start: "Bring the magnet",
  scene: (t) => {
    const near = () => span(t(), 0.25, 0.85);
    const bars = ["#F2F2F2", "#F2D544", "#4FC3D9", "#5BB85B", "#D957C9", "#E2483D", "#3552A8"];
    return (
      <>
        <Piece d={["r", -1, 1.75, -0.4, 4.4, 3.2, 2, "#5B4B3E"]} />
        <Piece d={["r", -1.2, 1.85, 0.62, 3.5, 2.5, 0.1, "#1D2733"]} />
        {bars.map((c, i) => (
          <Live key={c} p={[-2.6 + i * 0.47, 1.85, 0.7]} move={(g) => { const d = Math.max(0, 1 - Math.abs(-2.6 + i * 0.47 - 0.4) / 2.2) * near(); g.rotation.z = d * 0.6 * Math.sin(i * 1.7); g.scale.set(1, 1 - d * 0.3, 1); }}>
            <Piece d={["b", 0, 0, 0, 0.47, 2.3, 0.03, c]} />
          </Live>
        ))}
        <Live p={[0.3, 1.85, 0.75]} move={(g, s) => { const u = near(); g.scale.setScalar(Math.max(0.001, u * 1.4)); g.rotation.z = s; }}>
          {["#E2483D", "#5BB85B", "#3552A8", "#D957C9"].map((c, k) => <mesh key={c} position={[Math.cos(k * 1.57) * 0.22, Math.sin(k * 1.57) * 0.22, 0]}><circleGeometry args={[0.38, 24]} /><meshBasicMaterial color={c} transparent opacity={0.55} /></mesh>)}
        </Live>
        <Live move={(g) => { g.position.set(4.4 - near() * 2.9, 1.85, 1); }}><group rotation={[0, 0, 1.5708]}><Bar len={1.6} /></group></Live>
        <Tag text="old picture-tube TV" p={[3.3, 0.35, 1]} h={0.28} />
      </>
    );
  },
});

/* ── food and the body ── */

/** Cook the same leaves different ways: [way, share of vitamins kept]. */
export const cook = (ways: [string, number][], goal = "Cook the same spinach each way. The yellow sparks are the vitamins. Where do they go?"): Demo => ({
  goal, start: "Cook it", modes: ways.map((w) => w[0]),
  scene: (t, m) => {
    const [way, kept] = ways[m], water = /boil/i.test(way), steam = /steam/i.test(way), hot = !/raw/i.test(way);
    return (
      <>
        {bench}
        <group position={[-1.6, 0.24, 0]}>
          {hot && <Flame p={[0, 0, 0]} s={1.2} />}
          <Piece d={["c", 0, 0.95, 0, 2.2, 1.2, 2, "#8794A1"]} /><Piece d={["c", 0, 1.56, 0, 2.05, 0.04, 1.85, water ? "#9FD4EE" : "#5B6B7A"]} />
          {steam && <Piece d={["c", 0, 1.75, 0, 2, 0.06, 1.8, "#C8D2DA"]} />}
          {Array.from({ length: 8 }, (_, k) => <Piece key={k} d={["s", jit(k) * 1.2, 1.7 + (steam ? 0.15 : 0) + (k % 2) * 0.08, jit(k + 4) * 1, 0.6, 0.1, 0.35, "#3E8E3A", 0, k, 0.3]} />)}
          {Array.from({ length: 12 }, (_, k) => {
            const lost = k / 12 >= kept;
            return (
              <Live key={`${m}${k}`} move={(g, s) => {
                const u = lost ? span(t(), 0.1 + (k % 6) * 0.08, 0.7 + (k % 6) * 0.05) : 0;
                g.position.set(jit(k) * 1.1 + (water ? u * 3.4 : 0), 1.85 + (water ? -u * 0.6 : u * 2), jit(k + 2) * 0.8);
                g.visible = u < 0.99 || water;
                g.scale.setScalar(0.8 + Math.sin(s * 6 + k) * 0.2);
              }}><Piece d={["s", 0, 0, 0, 0.16, 0.16, 0.16, "#FFC928"]} /></Live>
            );
          })}
        </group>
        {water && <group position={[1.6, 0.24, 0]}><Piece d={["g", 0, 0.45, 0, 1.3, 0.9, 1.2, "#DDEFF8"]} /><Swell up by={() => span(t(), 0.1, 0.8)}><Piece d={["c", 0, 0.3, 0, 1.2, 0.6, 1.1, "#9FD4EE"]} /></Swell><Tag text="water poured away" p={[0, 0, 0.8]} h={0.25} /></group>}
        <group position={[3.8, 0.4, 0]}><Piece d={["b", 0, 1.1, -0.1, 0.8, 2.2, 0.08, "#FFFFFF"]} /><Live move={(g) => { g.scale.y = Math.max(0.001, 1 - t() * (1 - kept)); }}><Piece d={["b", 0, 1.1, 0, 0.6, 2.2, 0.1, "#FFC928"]} /></Live><Tag text="vitamins left" p={[0, -0.1, 0.3]} h={0.25} /></group>
      </>
    );
  },
});

/** Food goes from the gut into the blood and on to where it is needed. */
export const absorb = (food: string, colour: string, helper: string, target: string): Demo => ({
  goal: `Eat the ${food} with and without ${helper}. Follow the dots from the gut to the ${target}.`, start: "Eat and wait", modes: [`With ${helper}`, `Without ${helper}`],
  scene: (t, m) => (
    <>
      <Piece d={["h", -1.2, 0.9, 0, 0.8, 7, 0.8, "#F3B6A1", 0, 0, 1.5708]} />
      <Piece d={["h", 1.2, 2.3, 0, 0.5, 5.5, 0.5, "#D9473B", 0, 0, 1.5708]} />
      <Piece d={["b", -0.3, 1.6, 0, 0.6, 0.85, 0.5, m === 0 ? "#8FD19E" : "#B8C2CC"]} />
      {m === 0 && <Halo position={[-0.3, 1.6, 0.4]} size={1.1} color="#7FE08F" />}
      <group position={[4.3, 2.3, 0]}>{target === "bones" ? <><Piece d={["h", 0, 0, 0, 0.35, 1.8, 0.35, "#F4EEDC", 0, 0, 1.5708]} />{[-1, 1].map((s) => <Piece key={s} d={["s", s * 0.9, 0, 0, 0.5, 0.5, 0.5, "#F4EEDC"]} />)}</> : Array.from({ length: 6 }, (_, k) => <Piece key={k} d={["c", (k % 3) * 0.45 - 0.45, Math.floor(k / 3) * 0.45, 0, 0.38, 0.12, 0.38, "#C0392B", 1.5708]} />)}</group>
      <group position={[4.3, 0.55, 0]}><Piece d={["b", 0, 0, -0.1, 1.9, 0.4, 0.08, "#FFFFFF"]} /><Live move={(g) => { g.scale.x = Math.max(0.001, t() * (m === 0 ? 0.95 : 0.25)); g.position.x = -0.9 + g.scale.x * 0.9; }}><Piece d={["b", 0, 0, 0, 1.8, 0.3, 0.1, "#2E9E5B"]} /></Live><Tag text={target === "bones" ? "bone strength" : "blood strength"} p={[0, -0.45, 0.1]} h={0.24} /></group>
      {Array.from({ length: 14 }, (_, k) => (
        <Live key={`${m}${k}`} move={(g) => {
          const u = span(t(), k * 0.05, 0.4 + k * 0.05), pass = m === 0 ? k % 6 !== 0 : k % 4 === 0;
          const v = span(t(), 0.45 + k * 0.03, 0.75 + k * 0.03);
          if (u < 1) g.position.set(-4.4 + u * 3.9, 0.9, jit(k) * 0.3);
          else if (pass) g.position.set(-0.4 + v * 4.6, 0.9 + Math.min(1, v * 3) * 1.4, jit(k) * 0.2);
          else g.position.set(-0.5 + v * 3.5, 0.9, jit(k) * 0.3);
        }}><Piece d={["s", 0, 0, 0.45, 0.18, 0.18, 0.18, colour]} /></Live>
      ))}
      <Tag text={`${food} eaten`} p={[-4.2, 0.25, 0.6]} h={0.26} /><Tag text={helper} p={[-0.3, 2.3, 0.4]} h={0.26} /><Tag text="gut" p={[2.4, 0.3, 0.6]} h={0.24} /><Tag text="blood" p={[0, 2.85, 0.4]} h={0.24} />
    </>
  ),
});

/** A month of one diet, then a look at the blood: [diet, red cells gained 0…1]. */
export const blood = (diets: [string, number][], goal = "Try each diet for a month. Then look at the blood under the lens and at the person."): Demo => ({
  goal, start: "Let a month pass", modes: diets.map((d) => d[0]),
  scene: (t, m) => {
    const gain = diets[m][1], cells = () => 5 + Math.round(t() * gain * 13);
    return (
      <>
        <group position={[-3.2, 0, 0]}>
          <Piece d={["s", 0, 2.55, 0, 0.85, 0.9, 0.8, "#E2A98A"]} />
          <Live move={(g) => { const mat = (g.children[0] as unknown as { material: { opacity: number } }).material; mat.opacity = 0.75 * (1 - t() * gain); }}><mesh position={[0, 2.55, 0.02]} scale={[0.88, 0.93, 0.83]}><sphereGeometry args={[0.5, 24, 16]} /><meshStandardMaterial color="#F3F0EA" transparent opacity={0.75} depthWrite={false} /></mesh></Live>
          <Piece d={["d", 0, 2.68, -0.03, 0.92, 0.85, 0.85, "#3A2416"]} />
          {[-0.16, 0.16].map((e) => <Piece key={e} d={["s", e, 2.6, 0.38, 0.1, 0.12, 0.06, "#2A1B12"]} />)}
          <Piece d={["b", 0, 2.36, 0.4, 0.22, 0.04, 0.03, "#9B4A3A"]} />
          <Piece d={["r", 0, 1.45, 0, 1.05, 1.35, 0.6, "#4B8BD4"]} />{[-0.7, 0.7].map((x) => <Piece key={x} d={["h", x, 1.5, 0, 0.24, 1.1, 0.24, "#E2A98A", 0, 0, x * 0.3]} />)}
          {[-0.27, 0.27].map((x) => <Piece key={x} d={["h", x, 0.45, 0, 0.32, 1, 0.32, "#34495E"]} />)}
        </group>
        <group position={[1.6, 1.7, 0]}>
          <Piece d={["c", 0, 0, -0.1, 3.2, 0.1, 3.2, "#FFFFFF", 1.5708]} /><Piece d={["t", 0, 0, 0, 3.3, 0.16, 1, "#5B6B7A"]} />
          {Array.from({ length: 18 }, (_, k) => <Live key={`${m}${k}`} move={(g, s) => { g.visible = k < cells(); g.position.set(Math.cos(k * 2.4) * (0.2 + (k % 6) * 0.22), Math.sin(k * 2.4) * (0.2 + (k % 6) * 0.22), 0.1); g.rotation.z = s * 0.2 + k; }}><Piece d={["c", 0, 0, 0, 0.38, 0.12, 0.38, "#C0392B", 1.5708]} /></Live>)}
          <Tag text="a drop of blood" p={[0, -1.85, 0.2]} h={0.26} />
        </group>
      </>
    );
  },
});

type Sign = "eyes" | "legs" | "neck" | "gums" | "gut" | "tired" | "bones";
/** Leave one thing out of the food for months and watch the body: [diet, what shows]. */
export const lack = (items: [string, Sign][], goal = "Leave one thing out of the food and let the months pass. Watch which part of the body shows it."): Demo => ({
  goal, start: "Let the months pass", modes: items.map((i) => i[0]),
  scene: (t, m) => {
    const sign = items[m][1], u = () => span(t(), 0.15, 0.9);
    return (
      <>
        {sign === "eyes" && <Live move={(g) => { const mat = (g.children[0] as unknown as { material: { opacity: number } }).material; mat.opacity = u() * 0.55; }}><mesh position={[0, 2, -1.6]}><planeGeometry args={[40, 16]} /><meshBasicMaterial color="#141B33" transparent opacity={0} /></mesh></Live>}
        <group position={[-0.6, 0, 0]}>
          <Piece d={["s", 0, 2.75, 0, 0.85, 0.9, 0.8, "#E9BFA0"]} />{[-0.16, 0.16].map((e) => <Live key={e} move={(g) => { g.scale.y = sign === "eyes" ? Math.max(0.15, 1 - u() * 0.85) : sign === "tired" ? 1 - u() * 0.5 : 1; }} p={[e, 2.8, 0.38]}><Piece d={["s", 0, 0, 0, 0.1, 0.12, 0.06, "#2A1B12"]} /></Live>)}
          <Piece d={["d", 0, 2.88, -0.03, 0.92, 0.85, 0.85, "#3A2416"]} />
          <Live move={(g) => { g.visible = sign === "gums"; g.scale.setScalar(Math.max(0.001, u())); }} p={[0, 2.55, 0.4]}><Piece d={["s", 0, 0, 0, 0.32, 0.12, 0.08, "#D7263D"]} /></Live>
          <Swell p={[0, 2.25, 0.2]} by={() => (sign === "neck" ? u() : 0)}><Piece d={["s", 0, 0, 0, 0.6, 0.38, 0.4, "#E9BFA0"]} /></Swell>
          <Live move={(g) => { g.rotation.x = sign === "tired" ? u() * 0.25 : 0; }} p={[0, 1.55, 0]}><Piece d={["r", 0, 0, 0, 1.05, 1.35, 0.6, "#5BAE5A"]} /></Live>
          {sign === "gut" && Array.from({ length: 8 }, (_, k) => <Live key={k} move={(g, s) => { const speed = 1 - u() * 0.9; g.position.set(Math.sin(k + s * speed * 2) * 0.25, 1.9 - ((s * 0.4 * speed + k / 8) % 1) * 0.9, 0.35); }}><Piece d={["s", 0, 0, 0, 0.13, 0.13, 0.08, "#8A5A34"]} /></Live>)}
          {[-1, 1].map((s) => <Live key={s} p={[s * 0.27, 0.45, 0]} move={(g) => { g.rotation.z = sign === "legs" ? -s * u() * 0.28 : 0; }}><Piece d={["h", 0, 0, 0, 0.32, 1, 0.32, sign === "bones" ? "#34495E" : "#34495E"]} /></Live>)}
          {sign === "bones" && <Live move={(g) => { g.visible = u() > 0.5; }}>{[0, 1, 2].map((k) => <Piece key={k} d={["b", 0.27 + k * 0.03, 0.35 + k * 0.12, 0.2, 0.25, 0.04, 0.02, "#F4F4F4", 0, 0, 0.6 - k * 0.5]} />)}</Live>}
        </group>
        <group position={[2.6, 0.4, 0]}>
          <Piece d={["c", 0, 0.5, 0, 1.6, 0.12, 1.2, "#FFFFFF"]} />
          {Array.from({ length: 5 }, (_, k) => <Piece key={k} d={["s", -0.45 + k * 0.22, 0.62, jit(k) * 0.3, 0.26, 0.2, 0.26, ["#F4C95D", "#A9713F", "#5BAE5A", "#E2483D", "#FFFFFF"][k]]} />)}
          <Tag text={items[m][0]} p={[0, 0.1, 0.8]} h={0.26} />
        </group>
      </>
    );
  },
});

