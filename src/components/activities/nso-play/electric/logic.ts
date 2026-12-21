/**
 * The science behind the Class 7 "Electric Current and its Effects" stations, free of any
 * graphics. Scenes draw what these return; no function here knows the paper's options.
 */

export type Vec2 = [number, number];
export type Pole = "N" | "S";

/** Field at `p` from point poles (N = +1, S = −1), softened so it stays finite on a pole. */
export function poleField(p: Vec2, poles: { at: Vec2; q: number }[]): Vec2 {
  let x = 0;
  let y = 0;
  for (const { at, q } of poles) {
    const dx = p[0] - at[0];
    const dy = p[1] - at[1];
    const r2 = dx * dx + dy * dy + 0.01;
    const k = q / (r2 * Math.sqrt(r2));
    x += dx * k;
    y += dy * k;
  }
  return [x, y];
}
export const strength = (f: Vec2) => Math.hypot(f[0], f[1]);

/* ── Q1: two boards of four bulbs ─────────────────────────────── */
/** Which bulbs share a path from the cell, board by board (bulbs 0,1 on top; 2,3 below). */
export const Q1_PATHS = { I: [[0, 1], [2, 3]], II: [[0, 2], [1, 3]] } as const;
export type Q1World = { v: Record<string, 0 | 1>; on: boolean; out: string[] };
export const q1Initial: Q1World = { v: {}, on: false, out: [] };
/** Share of the 100 V across one bulb: two equal bulbs in a path split it; a gap stops it. */
export function q1Volts(w: Q1World, board: "I" | "II", bulb: number): number {
  if (!w.on) return 0;
  const path = Q1_PATHS[board].find((p) => (p as readonly number[]).includes(bulb))!;
  return path.some((b) => w.out.includes(`${board}${b}`)) ? 0 : 100 / path.length;
}

/* ── Q2: two bars in one winding ──────────────────────────────── */
export const Q2_ENDS: Record<"P" | "Q" | "X" | "Y", Vec2> = { P: [-1.75, 0.42], Q: [0.35, 0.42], X: [-0.35, -0.42], Y: [1.75, -0.42] };
/** Current runs left to right; the winding turns one way on PQ and the other way on XY. */
export const Q2_TURN = { PQ: 1, XY: -1 } as const;
export type Q2World = { fill: Record<string, string>; on: boolean; at: Vec2 };
export const q2Initial: Q2World = { fill: {}, on: false, at: [-1.1, -0.55] };
/** Right-hand rule: a turn about +x sends the field out of the right-hand end. */
export function q2Poles(): Record<"P" | "Q" | "X" | "Y", Pole> {
  const right = (turn: number): Pole => (turn > 0 ? "N" : "S");
  const other = (p: Pole): Pole => (p === "N" ? "S" : "N");
  const Q = right(Q2_TURN.PQ);
  const Y = right(Q2_TURN.XY);
  return { P: other(Q), Q, X: other(Y), Y };
}
export function q2Field(w: Q2World): Vec2 {
  if (!w.on) return [0, 1];
  const poles = q2Poles();
  return poleField(w.at, (["P", "Q", "X", "Y"] as const).map((e) => ({ at: Q2_ENDS[e], q: poles[e] === "N" ? 1 : -1 })));
}

/* ── Q3: the rod under the foils ──────────────────────────────── */
export type Q3World = { P: Pole | null; Q: Pole | null; near: boolean };
export const q3Initial: Q3World = { P: null, Q: null, near: false };
/** The last foil hangs from a north pole, so its free tip is north too; P is the nearer end. */
export const q3Push = (w: Q3World): "repel" | "attract" => (w.P === "N" ? "repel" : "attract");

/* ── Q4: the electromagnet ────────────────────────────────────── */
export type Q4World = { v: Record<string, 0 | 1>; on: boolean; life: number };
export const q4Initial: Q4World = { v: {}, on: false, life: 100 };
export const q4Pull = (w: Q4World) => (w.on ? Math.max(0, w.life) / 100 : 0);

/* ── Q5: two cells and a compass ──────────────────────────────── */
export type Q5World = { v: Record<string, 0 | 1>; closed: boolean; turned: boolean; at: Vec2 };
export const q5Initial: Q5World = { v: {}, closed: false, turned: false, at: [2.45, 0.2] };
/** As printed the cells face each other and cancel; with one turned round they add up. */
export const q5Volts = (w: Q5World) => (w.turned ? 3 : 0);
export const q5Current = (w: Q5World) => (w.closed ? q5Volts(w) / 3 : 0);

/** The circuit on the board, in the direction the current runs once a cell is turned round. */
export const Q5_LOOP: Vec2[] = [[-0.1, -0.95], [1.2, -0.95], [1.2, 0.95], [-2.6, 0.95], [-2.6, -0.95], [-0.1, -0.95]];
/** Which way the compass points: north on its own, across the wire when current flows. */
export function q5Needle(w: Q5World): Vec2 {
  const I = q5Current(w);
  let x = 0;
  let y = 1;
  if (I) {
    const h = 0.4; // the compass is held just in front of the board
    for (let i = 1; i < Q5_LOOP.length; i++) {
      const [ax, ay] = Q5_LOOP[i - 1];
      const [bx, by] = Q5_LOOP[i];
      for (let k = 0; k < 24; k++) {
        const t = (k + 0.5) / 24;
        const rx = w.at[0] - (ax + (bx - ax) * t);
        const ry = w.at[1] - (ay + (by - ay) * t);
        const r3 = Math.pow(rx * rx + ry * ry + h * h, 1.5);
        // dl × r, keeping the part that lies in the compass face.
        x += (((by - ay) / 24) * h * I * 1.6) / r3;
        y += ((-(bx - ax) / 24) * h * I * 1.6) / r3;
      }
    }
  }
  return [x, y];
}

/* ── Q6: where two magnets cancel ─────────────────────────────── */
export const Q6_POINTS: Record<"P" | "Q" | "R", Vec2> = { P: [0, 1.75], Q: [0, 0], R: [0, -1.75] };
export const Q6_POLES: { at: Vec2; q: number }[] = [
  { at: [-1.1, 1.05], q: 1 },
  { at: [-1.1, -1.05], q: -1 },
  { at: [1.1, 1.05], q: -1 },
  { at: [1.1, -1.05], q: 1 },
];
export type Q6World = { at: Vec2; flags: string[] };
export const q6Initial: Q6World = { at: [0.55, 1.45], flags: [] };
export const q6Field = (p: Vec2) => poleField(p, Q6_POLES);

/* ── Q7: two wires and three compasses ────────────────────────── */
export type Flow = -1 | 0 | 1;
export const Q7_WIRES: [number, number] = [-1, 1];
export const Q7_COMPASS = { P: -2, Q: 0, R: 2 } as const;
export type Q7World = { a: Flow; b: Flow };
export const q7Initial: Q7World = { a: 0, b: 0 };
/** Field across the board at x: positive points towards the student ("up" on the paper). */
export function q7Out(w: Q7World, x: number): number {
  const one = (flow: Flow, wire: number) => (flow === 0 ? 0 : -flow / (x - wire));
  return one(w.a, Q7_WIRES[0]) + one(w.b, Q7_WIRES[1]);
}

/* ── Q8: house wiring ─────────────────────────────────────────── */
export type Fix = "asIs" | "earth" | "moveSwitch" | "swap";
export type Q8World = { fix: Fix; on: boolean; fuse: boolean };
export const q8Initial: Q8World = { fix: "asIs", on: true, fuse: true };
/** `runs`: the lamp is lit. `hot`: touching the lamp's terminal gives a shock. */
export function q8State(w: Q8World): { runs: boolean; hot: boolean } {
  const runs = w.on && w.fuse;
  if (w.fix === "moveSwitch") return { runs, hot: w.on && w.fuse };
  if (w.fix === "swap") return { runs, hot: w.on };
  return { runs, hot: w.fuse };
}
export const Q8_FIX: Record<Fix, string> = {
  asIs: "As printed",
  earth: "Add an earth wire",
  moveSwitch: "Move the switch",
  swap: "Swap live and neutral",
};

/* ── Q9: magnet bench ─────────────────────────────────────────── */
export type Cut = "whole" | "across" | "along";
export type Sheet = "none" | "paper" | "wood" | "glass";
export type Q9World = { v: Record<string, 0 | 1>; bench: 0 | 1 | 2; cut: Cut; near: boolean; sheet: Sheet };
export const q9Initial: Q9World = { v: {}, bench: 0, cut: "whole", near: false, sheet: "none" };
/** Clips one piece can hold. Splitting along the length halves the pole; across does not. */
export const q9Clips = (cut: Cut) => (cut === "along" ? 3 : 6);

/* ── Q10: the switchboard ─────────────────────────────────────── */
export const Q10_SWITCHES = ["S1", "S2", "S3", "S4", "S5"] as const;
export type Q10World = { closed: string[] };
export const q10Initial: Q10World = { closed: [] };
export function q10Lit(w: Q10World) {
  const c = (s: string) => w.closed.includes(s);
  return { I: c("S1") && c("S2") && c("S5"), II: c("S1") && c("S3") && c("S5"), III: c("S1") && c("S4") };
}
