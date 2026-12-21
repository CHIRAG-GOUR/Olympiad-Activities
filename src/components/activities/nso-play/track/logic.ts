/**
 * The science behind the Class 7 "Motion and Time" stations, free of any graphics. Every curve is
 * read off the paper's own figure; no function here knows the paper's options.
 */

export type Pt = [number, number];
/** Straight-line reading of a graph at x, held flat beyond its ends. */
export function along(pts: Pt[], x: number): number {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
}

/* ── Q1: speed-time graphs of a 200 m race ────────────────────── */
export type Card = "A" | "B" | "C" | "D";
export type Q1World = { card: Card };
export const q1Initial: Q1World = { card: "A" };
/** Q's speed (share of the top speed) at share u of the time t. P speeds up evenly on every card. */
export const Q1_SPEED: Record<Card, (u: number) => number> = {
  A: (u) => u ** 2.6,
  B: () => 1,
  C: (u) => u * u * (3 - 2 * u),
  D: (u) => Math.min(1, 2 * u),
};
/** The area under that curve, which is the distance covered. */
const Q1_AREA: Record<Card, (u: number) => number> = {
  A: (u) => u ** 3.6 / 3.6,
  B: (u) => u,
  C: (u) => u ** 3 - u ** 4 / 2,
  D: (u) => (u < 0.5 ? u * u : u - 0.25),
};
/** Metres run at share u of the time; the scale makes P run exactly the 200 m. */
export const q1P = (u: number) => 200 * u * u;
export const q1Q = (card: Card, u: number) => 400 * Q1_AREA[card](u);

/* ── Q2: velocity falls from 20 to −20 m/s over 40 s ──────────── */
export const q2V = (t: number) => 20 - t;
export const q2X = (t: number) => 20 * t - (t * t) / 2;

/* ── Q3: odometer every five minutes from 7:30 ────────────────── */
export const Q3_KM = [36593, 36596, 36599, 36602, 36605];
export type Q3World = { step: number; km: number; min: number };
export const q3Initial: Q3World = { step: 0, km: 0, min: 0 };

/* ── Q4: pendulum of period 2 s beside a car at 20 m/s ────────── */
export const Q4_PERIOD = 2;
export const q4Side = (t: number) => -Math.cos((2 * Math.PI * t) / Q4_PERIOD);
/** Velocity as the figure draws it: zero at release, then up. */
export const q4V = (t: number) => Math.sin((2 * Math.PI * t) / Q4_PERIOD);
export const q4Car = (t: number) => 20 * t;

/* ── Q5: falling ball, 12 images a second, 6 m over the images shown ── */
export const Q5_GAP = 1.5;
export const Q5_SHOTS = 5;
export type Q5World = { shots: number };
export const q5Initial: Q5World = { shots: 1 };
/** Metres fallen by image n (the first image is at the top). */
export const q5Fall = (n: number) => (n - 1) * Q5_GAP;

/* ── Q6: down a slope, along a smooth flat ────────────────────── */
export const Q6_SLOPE_TIME = 2;
export const Q6_SLOPE = 4.4;
/** Distance rolled along the track, and the speed then. */
export function q6(t: number): { s: number; v: number } {
  const a = (2 * Q6_SLOPE) / Q6_SLOPE_TIME ** 2;
  if (t <= Q6_SLOPE_TIME) return { s: (a * t * t) / 2, v: a * t };
  return { s: Q6_SLOPE + a * Q6_SLOPE_TIME * (t - Q6_SLOPE_TIME), v: a * Q6_SLOPE_TIME };
}

/* ── Q7, Q8, Q10: distance-time graphs off the paper ──────────── */
export const Q7_LINE: Pt[] = [[0, 0], [5, 10], [10, 10], [15, 30], [20, 30]];
/** Minutes after 9:00 against kilometres. X starts at 10:00; they are both at 40 km at 10:30. */
export const Q8_X: Pt[] = [[60, 0], [105, 60]];
export const Q8_Y: Pt[] = [[0, 0], [112.5, 50]];
export const clockTime = (min: number, from = 9 * 60) => {
  const m = Math.floor(from + min + 0.001);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};
export const Q10_LINE: Pt[] = [[0, 0], [10, 5], [20, 7], [30, 10], [40, 7]];
export type Judged = { v: Record<string, 0 | 1> };
export const judged: Judged = { v: {} };

/* ── Q9: Y to W takes 2 s ─────────────────────────────────────── */
export const Q9_QUARTER = 2;
/** −1 at W, 0 at Y, 1 at X; it sets off from Y towards W. */
export const q9Side = (t: number) => -Math.sin((Math.PI / 2 / Q9_QUARTER) * t);
