import { test } from "node:test";
import assert from "node:assert/strict";
import { NSO7_QUESTIONS } from "@/data/nso7";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import * as L from "@/components/activities/nso-play/electric/logic";

const q = (n: number) => NSO7_QUESTIONS.find((x) => x.id === `nso7_ec_q${String(n).padStart(2, "0")}`)!;
const key = (n: number) => q(n).multipleChoiceConfig!.correctOptionId;

test("Q1: every bulb gets the same share, and a missing bulb darkens only its own path", () => {
  const on = { ...L.q1Initial, on: true };
  const all = (["I", "II"] as const).flatMap((b) => [0, 1, 2, 3].map((i) => L.q1Volts(on, b, i)));
  assert.deepEqual(new Set(all), new Set([50]));
  const w = { ...on, out: ["II0"] };
  assert.deepEqual([0, 1, 2, 3].map((i) => L.q1Volts(w, "II", i)), [0, 50, 0, 50]);
});

test("Q2: the poles the winding makes are the key, and the compass agrees at every end", () => {
  const poles = L.q2Poles();
  assert.equal(deriveSlots(q(2).customConfig!.activity, { fill: poles }).optionId, key(2));
  const outward: Record<string, number> = { P: -1, Q: 1, X: -1, Y: 1 };
  for (const e of ["P", "Q", "X", "Y"] as const) {
    const [x, y] = L.Q2_ENDS[e];
    const f = L.q2Field({ fill: {}, on: true, at: [x + outward[e] * 0.3, y] });
    assert.equal(Math.sign(f[0]), outward[e] * (poles[e] === "N" ? 1 : -1), e);
  }
});

test("Q3: only a rod with a north end at P is pushed away", () => {
  const push = (P: L.Pole | null, Q: L.Pole | null) => L.q3Push({ P, Q, near: true });
  assert.deepEqual([push("N", "S"), push("S", "N"), push(null, null)], ["repel", "attract", "attract"]);
  assert.equal(key(3), "B"); // P is a north pole
});

test("Q4 and Q5: no current, no magnet", () => {
  assert.equal(L.q4Pull({ v: {}, on: false, life: 100 }), 0);
  assert.equal(L.q4Pull({ v: {}, on: true, life: 0 }), 0);
  assert.equal(L.q4Pull({ v: {}, on: true, life: 100 }), 1);
  assert.equal(L.q5Current({ ...L.q5Initial, closed: true }), 0);
  assert.equal(L.q5Current({ ...L.q5Initial, closed: true, turned: true }), 1);
});

test("Q6: the field is zero at Q only", () => {
  const zero = (["P", "Q", "R"] as const).filter((p) => L.strength(L.q6Field(L.Q6_POINTS[p])) < 1e-9);
  assert.deepEqual(zero, ["Q"]);
  assert.equal(key(6), "A"); // Q only
});

test("Q7: the figure's currents turn the needles up, down, up", () => {
  const up = (x: number) => L.q7Out({ a: 1, b: -1 }, x) > 0;
  assert.deepEqual([up(L.Q7_COMPASS.P), up(L.Q7_COMPASS.Q), up(L.Q7_COMPASS.R)], [true, false, true]);
  assert.equal(key(7), "B");
});

test("Q8: only moving the switch leaves the lamp dead with the switch off and with the fuse out", () => {
  const safe = (fix: L.Fix) => !L.q8State({ fix, on: false, fuse: true }).hot && !L.q8State({ fix, on: true, fuse: false }).hot;
  assert.deepEqual((Object.keys(L.Q8_FIX) as L.Fix[]).filter(safe), ["moveSwitch"]);
  assert.equal(key(8), "C"); // the switch belongs on the live wire
});

test("Q10: of the four printed switch sets, only the key lights bulb I alone", () => {
  const sets = [["S1", "S2", "S5"], ["S3", "S4"], ["S2", "S3", "S5"], ["S1", "S2", "S3", "S4", "S5"]];
  const only = sets.filter((closed) => { const l = L.q10Lit({ closed }); return l.I && !l.II && !l.III; });
  assert.deepEqual(only, [sets["ABCD".indexOf(key(10)!)]]);
});
