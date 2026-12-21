import { test } from "node:test";
import assert from "node:assert/strict";
import * as L from "@/components/activities/nso-play/track/logic";

/** The race-track stations must lead to the paper's own key. */
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test("the stations show what the answer key says", () => {
  // Q1: only graph C lets P and Q cover the same 200 m in time t.
  near(L.q1P(1), 200);
  assert.deepEqual((["A", "B", "C", "D"] as const).filter((c) => Math.abs(L.q1Q(c, 1) - 200) < 1e-6), ["C"]);
  // Q2: out 200 m, back 200 m.
  near(L.q2X(20), 200);
  near(L.q2X(40), 0);
  // Q3: 12 km in 20 minutes is 10 m/s.
  near(((L.Q3_KM[4] - L.Q3_KM[0]) * 1000) / (20 * 60), 10);
  // Q4: five oscillations take the car 200 m.
  near(L.q4Car(5 * L.Q4_PERIOD), 200);
  // Q5: 12 images a second, 1.5 m apart.
  near(L.q5Fall(L.Q5_SHOTS), 6);
  near((L.q5Fall(2) - L.q5Fall(1)) * 12, 18);
  // Q6: faster and faster on the slope, then steady.
  assert.ok(L.q6(1).v < L.q6(1.8).v);
  near(L.q6(2.4).v, L.q6(3).v);
  // Q7: most ground is covered from 10 s to 15 s.
  const gain = [0, 5, 10, 15].map((t) => L.along(L.Q7_LINE, t + 5) - L.along(L.Q7_LINE, t));
  assert.equal(gain.indexOf(Math.max(...gain)), 2);
  // Q8: together at 10:30, 40 km out.
  near(L.along(L.Q8_X, 90), 40);
  near(L.along(L.Q8_Y, 90), 40);
  // Q9: back at Y, moving the same way, after 8 s.
  near(L.q9Side(8), 0);
  assert.ok(L.q9Side(2) < -0.99 && L.q9Side(6) > 0.99);
  // Q10: 10 m out, 3 m back.
  near(L.along(L.Q10_LINE, 30), 10);
  near(L.along(L.Q10_LINE, 40), 7);
});
