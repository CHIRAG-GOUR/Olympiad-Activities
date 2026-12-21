import { test } from "node:test";
import assert from "node:assert/strict";
import { NSO9_EXAMS, NSO9_QUESTIONS } from "@/data/nso9";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { NSO_ACTIVITY_MAP } from "@/components/activities/nso-play/registry";
import { deriveSort } from "@/components/activities/nso-play/Sort";
import { deriveJudge } from "@/components/activities/nso-play/Judge";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import { deriveClues } from "@/components/activities/nso-play/Clues";

const id = (p: string, n: number) => `nso9_${p}_q${String(n).padStart(2, "0")}`;
const q = (qid: string) => NSO9_QUESTIONS.find((x) => x.id === qid)!;
const cfg = (qid: string) => q(qid).customConfig!.activity;
const opts = (qid: string) => q(qid).multipleChoiceConfig!.options;
const sortAt = (qid: string, bins: Record<string, number>, rest = 1) => {
  const place: Record<string, number> = {};
  for (const it of cfg(qid).items) place[it.id] = bins[it.label] ?? rest;
  return deriveSort(cfg(qid), opts(qid), { place, cut: {} });
};
const marks = (qid: string, second: string) =>
  deriveJudge(cfg(qid), { v: Object.fromEntries(cfg(qid).statements.map((s: { id: string }) => [s.id, second.split(",").includes(s.id) ? 1 : 0])) });
const only = (qid: string, one: string, pickFalse = false) => marks(qid, pickFalse ? one : "ABCD".replace(one, "").split("").join(","));
const fill = (qid: string, f: Record<string, string>) => deriveSlots(cfg(qid), { fill: f });
const x = (qid: string, word: string) => fill(qid, { x: word });
const tick = (qid: string, ...cells: string[]) => deriveClues(cfg(qid), { tick: Object.fromEntries(cells.map((c) => [c, true])) });
const [P, Ch, B, T] = [(n: number) => id("mf", n), (n: number) => id("mm", n), (n: number) => id("cl", n), (n: number) => id("ts", n)];
const CHEEK = ["(i) Scrape the cheek", "(ii) Add glycerin", "(iii) Add methylene blue", "(iv) Rinse the mouth"];
const NB = "No blue-black";

const WORK: Record<string, () => { optionId?: string }> = {
  [P(1)]: () => fill(P(1), { "Velocity of a body": "Can change", "Direction of a velocity": "Can change", "Magnitude of a velocity": "Can change" }),
  [P(2)]: () => sortAt(P(2), { Newton: 0 }),
  [P(3)]: () => x(P(3), "Force"),
  [P(4)]: () => fill(P(4), { d: "20", t: "5" }),
  [P(5)]: () => only(P(5), "A"),
  [P(6)]: () => only(P(6), "C"),
  [P(7)]: () => x(P(7), "Sliding friction"),
  [P(8)]: () => x(P(8), "Rolling friction"),
  [P(9)]: () => fill(P(9), { Polishing: "Reduces friction", Streamlining: "Reduces friction", "Using ball bearing": "Reduces friction" }),
  [P(10)]: () => sortAt(P(10), { Newton: 1 }, 0),
  [P(11)]: () => only(P(11), "B"),
  [P(12)]: () => fill(P(12), { d: "5000", cmp: "more" }),
  [P(13)]: () => fill(P(13), { v2: "225", u2: "100" }),
  [P(14)]: () => only(P(14), "B"),
  [P(15)]: () => fill(P(15), { Speed: "Stays the same", Direction: "Keeps changing" }),
  [P(16)]: () => x(P(16), "Displacement"),
  [P(17)]: () => only(P(17), "A"),
  [P(18)]: () => fill(P(18), { t2: "100" }),
  [P(19)]: () => fill(P(19), { num: "1000", den: "3600" }),
  [P(20)]: () => only(P(20), "A"),
  [P(21)]: () => fill(P(21), { v: "the speed is zero" }),
  [Ch(1)]: () => only(Ch(1), "A"),
  [Ch(2)]: () => fill(Ch(2), { first: "Nitrogen", second: "Argon" }),
  [Ch(3)]: () => fill(Ch(3), { Colour: "Colourless", State: "Liquid" }),
  [Ch(4)]: () => only(Ch(4), "B"),
  [Ch(5)]: () => only(Ch(5), "C"),
  [Ch(6)]: () => fill(Ch(6), { Colour: "White", When: "Instantly" }),
  [Ch(7)]: () => fill(Ch(7), { Solids: "Do not flow", Liquids: "Flow", Gases: "Flow" }),
  [Ch(8)]: () => x(Ch(8), "Compressibility"),
  [Ch(9)]: () => fill(Ch(9), { Pressure: "Increase", Temperature: "Decrease" }),
  [Ch(10)]: () => x(Ch(10), "Latent heat of vaporization"),
  [Ch(11)]: () => sortAt(Ch(11), { Sand: 1 }, 0),
  [Ch(12)]: () => sortAt(Ch(12), { Blood: 0 }),
  [Ch(13)]: () => x(Ch(13), "Scattered"),
  [Ch(14)]: () => sortAt(Ch(14), { "Soda water": 0 }),
  [Ch(15)]: () => only(Ch(15), "C"),
  [Ch(16)]: () => sortAt(Ch(16), { Iodine: 0 }),
  [Ch(17)]: () => sortAt(Ch(17), { "Saline water": 1 }, 0),
  [Ch(18)]: () => x(Ch(18), "Carbon dioxide"),
  [Ch(19)]: () => sortAt(Ch(19), { Copper: 1 }, 0),
  [Ch(20)]: () => sortAt(Ch(20), { Milk: 0 }),
  [Ch(21)]: () => x(Ch(21), "Gas"),
  [Ch(22)]: () => sortAt(Ch(22), { Ink: 1 }, 0),
  [Ch(23)]: () => only(Ch(23), "D"),
  [Ch(24)]: () => fill(Ch(24), { Copper: "Solid", Zinc: "Solid" }),
  [Ch(25)]: () => only(Ch(25), "A"),
  [Ch(26)]: () => x(Ch(26), "Mercury"),
  [B(1)]: () => x(B(1), "Safranin"),
  [B(2)]: () => x(B(2), "10X"),
  [B(3)]: () => only(B(3), "B"),
  [B(4)]: () => x(B(4), "Protoplast"),
  [B(5)]: () => x(B(5), "Tonoplast"),
  [B(6)]: () => only(B(6), "B"),
  [B(7)]: () => fill(B(7), { "Step 1": CHEEK[3], "Step 2": CHEEK[0], "Step 3": CHEEK[2], "Step 4": CHEEK[1] }),
  [B(8)]: () => sortAt(B(8), { "Cell wall": 1 }, 0),
  [B(9)]: () => only(B(9), "A", true),
  [B(10)]: () => only(B(10), "B"),
  [B(11)]: () => x(B(11), "Endocytosis"),
  [B(12)]: () => fill(B(12), { "Water outside the cell": "More", "Water inside the cell": "Less" }),
  [B(13)]: () => tick(B(13), "B:0", "C:0", "D:0", "D:1"),
  [B(14)]: () => only(B(14), "A"),
  [B(15)]: () => only(B(15), "D"),
  [B(16)]: () => fill(B(16), { Protein: NB, Oil: NB, Starch: "Blue-black", Sucrose: NB }),
  [B(17)]: () => x(B(17), "A dye"),
  [B(18)]: () => only(B(18), "B"),
  [B(19)]: () => x(B(19), "Metanil yellow"),
  [B(20)]: () => fill(B(20), { "Cell wall is present": "True", "Only one nucleus is present": "True", "Intercellular spaces are not there": "True" }),
  [T(1)]: () => x(T(1), "Bichat"),
  [T(2)]: () => fill(T(2), { "Tips of root and shoot": "Apical", "Base of internodes": "Intercalary", "Sides of stem and root": "Lateral" }),
  [T(3)]: () => x(T(3), "Cellulose and pectin"),
  [T(4)]: () => sortAt(T(4), { Aerenchyma: 0 }),
  [T(5)]: () => sortAt(T(5), { "Xylem parenchyma": 0 }),
  [T(6)]: () => only(T(6), "B"),
  [T(7)]: () => sortAt(T(7), { "Phloem fibres": 1 }, 0),
  [T(8)]: () => fill(T(8), { Xylem: "One way", Phloem: "Both ways" }),
  [T(9)]: () => x(T(9), "Suberin"),
  [T(10)]: () => marks(T(10), "ii,iv"),
};

test("four Class 9 papers in the exam bank", () => {
  assert.deepEqual(NSO9_EXAMS.map((e) => e.questionIds.length), [21, 26, 20, 10]);
  for (const e of NSO9_EXAMS) {
    assert.equal(e.grade, 9);
    assert.ok(SEED_EXAMS.some((s) => s.id === e.id));
    for (const qid of e.questionIds) assert.ok(SEED_QUESTIONS.some((s) => s.id === qid), `${qid} not seeded`);
  }
  for (const s of NSO9_QUESTIONS) assert.ok(NSO_ACTIVITY_MAP[s.id], `${s.id} has no activity`);
});

test("answer keys (worked out; no sheet had one)", () => {
  const keys = (p: string) => NSO9_QUESTIONS.filter((s) => s.id.startsWith(`nso9_${p}_`)).map((s) => s.multipleChoiceConfig!.correctOptionId).join("");
  assert.equal(keys("mf"), "DABAACCADDBAABCAAAAAB");
  assert.equal(keys("mm"), "AACBCCCBCDBACACADBCBCDDCAC");
  assert.equal(keys("cl"), "ACBBCBBBABBBDADCCBCD");
  assert.equal(keys("ts"), "ABCBDBDACB");
});

test("doing the working lands on the key", () => {
  assert.equal(Object.keys(WORK).length, NSO9_QUESTIONS.length);
  for (const [qid, run] of Object.entries(WORK)) assert.equal(run().optionId, q(qid).multipleChoiceConfig!.correctOptionId, qid);
});

test("wrong work never lands on the key", () => {
  assert.equal(fill(P(19), { num: "3600", den: "1000" }).optionId, "C");
  assert.equal(fill(P(18), { t2: "10" }).optionId, "D");
  assert.equal(fill(Ch(2), { first: "Oxygen", second: "Argon" }).optionId, "B");
  assert.equal(tick(B(13), "B:0", "C:0", "C:1").optionId, "C");
  assert.equal(fill(P(9), { Polishing: "Reduces friction", Streamlining: "Increases friction", "Using ball bearing": "Reduces friction" }).optionId, undefined);
});
