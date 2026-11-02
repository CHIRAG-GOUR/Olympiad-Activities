import { test } from "node:test";
import assert from "node:assert/strict";
import { IGKO_G6_INDIAWORLD_EXAM, IGKO_G6_INDIAWORLD_KEY, IGKO_G6_INDIAWORLD_QUESTIONS } from "@/data/igko_g6_indiaworld";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { IGKO_G6_INDIAWORLD_ACTIVITY_MAP } from "@/components/activities/igko_g6_indiaworld-play/registry";
import * as L from "@/components/activities/igko_g6_indiaworld-play/logic";

const options = (n: number) => IGKO_G6_INDIAWORLD_QUESTIONS.find((q) => q.customConfig?.questionNumber === n)!.multipleChoiceConfig!.options;
const pick = (n: number, ev: L.Evaluation) => L.resolveOption(options(n), ev);

test("verified key from the source paper (India and the World)", () => {
  assert.equal(IGKO_G6_INDIAWORLD_KEY, "CCCCBCBCCBCCBBA");
  for (const q of IGKO_G6_INDIAWORLD_QUESTIONS) {
    const num = q.customConfig!.questionNumber as number;
    assert.equal(q.multipleChoiceConfig!.correctOptionId, IGKO_G6_INDIAWORLD_KEY[num - 1]);
    assert.ok(IGKO_G6_INDIAWORLD_ACTIVITY_MAP[q.id], `${q.id} has no registered activity`);
    assert.ok(IGKO_G6_INDIAWORLD_ACTIVITY_MAP[q.questionId], `${q.questionId} has no registered activity`);
    assert.equal(q.customConfig?.activityOnly, false);
  }
});

test("India & World questions each map to the official answer key through their activity", () => {
  // Q1: BRI - Option C (military)
  const q1Ev = L.evaluateBri({ placed: ["railway", "port"], stamped: "military" });
  assert.equal(pick(1, q1Ev), "C");

  // Q2: UNSC - Option C (Germany left outside permanent 5)
  const q2Ev = L.evaluateUnsc({ seats: ["usa", "russia", "uk", "france", "china"] });
  assert.equal(pick(2, q2Ev), "C");

  // Q3: Mesopotamia - Option C (Tigris and Euphrates)
  const q3Ev = L.evaluateMeso({ examined: [0, 1], city: "tigrisEuphrates" });
  assert.equal(pick(3, q3Ev), "C");

  // Q4: SDG - Option C (Military Expansion rejected)
  const q4Ev = L.evaluateSdg({ built: ["water", "school"], rejected: "barracks" });
  assert.equal(pick(4, q4Ev), "C");

  // Q5: Ring of Fire - Option B (Subduction zones)
  const q5Ev = L.evaluateTectonic({ run: { left: "oceanic", right: "continental", motion: "converge", coldCurrent: false, glacierMelt: false }, log: [], pinned: "subduction" });
  assert.equal(pick(5, q5Ev), "B");

  // Q6: Sea Route Mumbai to London - Option C (Suez Canal)
  const q6Ev = L.evaluateShip({ route: "suez", sailed: ["suez"], logged: "suez" });
  assert.equal(pick(6, q6Ev), "C");

  // Q7: Zero place value - Option B (place value notation)
  const q7Ev = L.evaluateZero({ wheels: [1, 0, 5, 2], plaque: "placeValue" });
  assert.equal(pick(7, q7Ev), "B");

  // Q8: Act East - Option C (regional power and economic interests)
  const q8Ev = L.evaluateActEast({ links: [{ partner: "vietnam", kind: "trade" }], sealed: "regional" });
  assert.equal(pick(8, q8Ev), "C");

  // Q9: Suez Canal purpose - Option C (shorten maritime route Europe and Asia)
  const q9Ev = L.evaluateSuez({ dug: [0, 1, 2, 3, 4], raced: true, plaque: "trade" });
  assert.equal(pick(9, q9Ev), "C");

  // Q10: IMF currency collapse - Option B (IMF)
  const q10Ev = L.evaluateCrisis({ routed: { currency: "imf" } });
  assert.equal(pick(10, q10Ev), "B");

  // Q11: ICJ Headquarters - Option C (The Hague, Netherlands)
  const q11Ev = L.evaluateFlight({ landed: "hague", flights: 1 });
  assert.equal(pick(11, q11Ev), "C");

  // Q12: Brexit withdrawal - Option C (European Union (EU))
  const q12Ev = L.evaluateBrexit({ docked: "eu", stage: 2 });
  assert.equal(pick(12, q12Ev), "C");

  // Q13: Veda related to music - Option B (Sama Veda)
  const q13Ev = L.evaluateVeda({ inspected: ["rig", "sama"], onStand: "sama" });
  assert.equal(pick(13, q13Ev), "B");

  // Q14: Dark Continent moniker - Option B (Africa)
  const q14Ev = L.evaluateContinent({ visited: ["River Nile"], flag: "africa" });
  assert.equal(pick(14, q14Ev), "B");

  // Q15: Willy Willy cyclone - Option A (Australia)
  const q15Ev = L.evaluateCyclone({ lat: -20, lon: 134, warned: "australia" });
  assert.equal(pick(15, q15Ev), "A");
});

