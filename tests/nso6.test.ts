import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { NSO6_EXAMS, NSO6_QUESTIONS } from "@/data/nso6";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { NSO_ACTIVITY_MAP } from "@/components/activities/nso-play/registry";
import { deriveSort } from "@/components/activities/nso-play/Sort";
import { deriveJudge } from "@/components/activities/nso-play/Judge";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import { deriveClues } from "@/components/activities/nso-play/Clues";
import { deriveVenn } from "@/components/activities/nso-play/Venn";
import { deriveCircle } from "@/components/activities/nso-play/Circle";
import type { Question } from "@/types/question";

const id = (p: string, n: number) => `nso6_${p}_q${String(n).padStart(2, "0")}`;
const q = (qid: string) => NSO6_QUESTIONS.find((x) => x.id === qid)!;
const cfg = (qid: string) => q(qid).customConfig!.activity;
const opts = (qid: string) => q(qid).multipleChoiceConfig!.options;

/** Every card placed by label; unnamed cards go to `rest`. */
const sortAt = (qid: string, bins: Record<string, number>, rest = 1) => {
  const place: Record<string, number> = {};
  for (const it of cfg(qid).items) place[it.id] = bins[it.label] ?? rest;
  return deriveSort(cfg(qid), opts(qid), { place, cut: {} });
};
/** Mark `yes` options with the first label, the rest with the second. */
const judge = (qid: string, yes: string) =>
  deriveJudge(cfg(qid), { v: Object.fromEntries("ABCD".split("").map((o) => [o, yes.includes(o) ? 0 : 1])) });
/** Ticks as "C:0,C:1,A:1". */
const clues = (qid: string, ticks: string) => deriveClues(cfg(qid), { tick: Object.fromEntries(ticks.split(",").map((t) => [t, true])) });
const blank = (qid: string, tile: string) => deriveSlots(cfg(qid), { fill: { x: tile } });

const M = (n: number) => id("sm", n);
const S = (n: number) => id("ss", n);
const G = (n: number) => id("mg", n);
const T = (n: number) => id("s2", n);
const F = (n: number) => id("cf", n);

const WORK: Record<string, () => { optionId?: string }> = {
  [M(1)]: () => clues(M(1), "C:0,C:1"),
  [M(2)]: () => blank(M(2), "Solubility"),
  [M(3)]: () => clues(M(3), "B:0,B:1,C:0,D:0"),
  [M(4)]: () => clues(M(4), "A:0,C:0,C:1"),
  [M(5)]: () => blank(M(5), "Rigidity"),
  [M(7)]: () => judge(M(7), "B"),
  [M(8)]: () => judge(M(8), "B"),
  [M(9)]: () => clues(M(9), "B:0,B:1,C:0,D:0"),
  [M(10)]: () => judge(M(10), "C"),
  [M(11)]: () => judge(M(11), "D"),
  [M(12)]: () => judge(M(12), "B"),
  [M(13)]: () => judge(M(13), "C"),
  [M(14)]: () => blank(M(14), "Hardness"),
  [M(15)]: () => judge(M(15), "C"),
  [M(16)]: () => clues(M(16), "A:0,A:1,B:0,C:0,D:1"),
  [M(17)]: () => blank(M(17), "Reaction to air (rusting)"),
  [M(18)]: () => clues(M(18), "B:0,C:0,D:0,D:1"),
  [M(19)]: () => judge(M(19), "C"),
  [M(20)]: () => blank(M(20), "Flexibility"),
  [M(21)]: () => clues(M(21), "C:0,C:1,A:1"),
  [M(22)]: () => clues(M(22), "C:0,C:1"),
  [M(23)]: () => judge(M(23), "C"),
  [M(24)]: () => judge(M(24), "ACD"),
  [M(25)]: () => blank(M(25), "Porosity"),

  [S(1)]: () => sortAt(S(1), { "Iron nails and sawdust": 1, "Big stones in rice": 0, "Sand settling in water": 2, "Tea leaves and tea": 3 }),
  [S(2)]: () => sortAt(S(2), { "Sand and water": 0 }),
  [S(3)]: () => blank(S(3), "Salt is soluble"),
  [S(4)]: () => sortAt(S(4), { "Rice and small stones": 2, "Grain and husk": 1, "Iron pins and sand": 3, "Chalk powder and water": 0 }),
  [S(5)]: () => judge(S(5), "C"),
  [S(6)]: () => sortAt(S(6), { "Sand and iron filings": 2, "Stones in pulses": 0, "Chalk in water": 1, "Flour and bran": 3 }),
  [S(7)]: () => clues(S(7), "A:0,B:0,B:1,C:0"),
  [S(8)]: () => sortAt(S(8), { "Salt from seawater": 0 }),
  [S(9)]: () => blank(S(9), "Sieving"),
  [S(10)]: () => judge(S(10), "D"),
  [S(11)]: () => blank(S(11), "Sugar is soluble"),
  [S(12)]: () => sortAt(S(12), { "Chaff and grain": 2, "Stones in rice": 0, "Flour and bran": 1, "Water over settled mud": 3 }),
  [S(14)]: () => judge(S(14), "C"),
  [S(15)]: () => blank(S(15), "It is soluble"),
  [S(16)]: () => clues(S(16), "C:0,C:1,B:0"),
  [S(17)]: () => judge(S(17), "A"),
  [S(18)]: () => judge(S(18), "C"),
  [S(19)]: () => judge(S(19), "C"),
  [S(20)]: () => deriveSlots(cfg(S(20)), { fill: { s1: "Magnetic separation", s2: "Filtration", s3: "Evaporation" } }),
  [S(21)]: () => judge(S(21), "D"),
  [S(22)]: () => judge(S(22), "B"),
  [S(23)]: () => sortAt(S(23), { Evaporation: 0 }),
  [S(24)]: () => judge(S(24), "C"),
  [S(25)]: () => sortAt(S(25), { "Salt and iron": 0, "Oil and water": 1, "Milk and water": 2, "Sugar and water": 3 }),

  [G(1)]: () => judge(G(1), "A"),
  [G(2)]: () => judge(G(2), "B"),
  [G(3)]: () => sortAt(G(3), { "Compass – detects magnetic influence": 0 }),
  [G(4)]: () => judge(G(4), "C"),
  [G(5)]: () => sortAt(G(5), { "Object jumps toward the magnet": 0 }),
  [G(6)]: () => blank(G(6), "Repulsion"),
  [G(7)]: () => judge(G(7), "B"),
  [G(8)]: () => judge(G(8), "C"),
  [G(9)]: () => judge(G(9), "B"),
  [G(10)]: () => sortAt(G(10), { Notebook: 1 }, 0),
  [G(11)]: () => blank(G(11), "to preserve their magnetic strength"),
  [G(12)]: () => judge(G(12), "C"),
  [G(13)]: () => judge(G(13), "B"),
  [G(14)]: () => sortAt(G(14), { "Closing a refrigerator door": 1 }, 0),
  [G(15)]: () => blank(G(15), "Magnetic strength is concentrated at the poles"),
  [G(16)]: () => judge(G(16), "C"),
  [G(17)]: () => judge(G(17), "B"),
  [G(18)]: () => blank(G(18), "the ends (poles)"),
  [G(19)]: () => judge(G(19), "B"),
  [G(20)]: () => judge(G(20), "B"),
  [G(21)]: () => judge(G(21), "B"),
  [G(22)]: () => judge(G(22), "B"),
  [G(23)]: () => judge(G(23), "A"),
  [G(24)]: () => sortAt(G(24), { "Try lifting aluminum foil with a magnet": 0 }),
  [G(25)]: () => blank(G(25), "it does not contain magnetic materials"),

  [T(1)]: () => judge(T(1), "C"),
  [T(2)]: () => sortAt(T(2), { Iron: 1, Plastic: 1, Water: 2, Wood: 0 }),
  [T(3)]: () => sortAt(T(3), { Glass: 0, Wood: 2, "Frosted Glass": 1, Metal: 2 }),
  [T(4)]: () => sortAt(T(4), { "Owner's name": 1 }, 0),
  [T(5)]: () => judge(T(5), "C"),
  [T(6)]: () =>
    deriveVenn(cfg(T(6)), opts(T(6)), {
      in: { Chalk: { sol: 1, tr: 1 }, Copper: { sol: 1, tr: 1 }, Salt: { sol: 0, tr: 0 }, Wood: { sol: 1, tr: 1 } },
    }),
  [T(7)]: () => judge(T(7), "C"),
  [T(8)]: () => sortAt(T(8), { "Conduct electricity": 0 }),
  [T(9)]: () => clues(T(9), "A:0,B:0,C:1,D:0,D:1"),
  [T(10)]: () => clues(T(10), "A:1,B:0,B:1,C:0,D:0"),
  [T(11)]: () => judge(T(11), "C"),
  [T(12)]: () => sortAt(T(12), { Brick: 2, "Frosted plastic": 1, "Paper sheet": 2, "Clear glass": 0 }),
  [T(13)]: () => sortAt(T(13), { Plastic: 1 }, 0),
  [T(14)]: () => blank(T(14), "it is denser than water"),
  [T(15)]: () => clues(T(15), "A:0"),
  [T(16)]: () => judge(T(16), "B"),
  [T(17)]: () => clues(T(17), "B:0,B:1,D:1"),
  [T(18)]: () => sortAt(T(18), { "Clean water": 0 }, 1),
  [T(19)]: () => sortAt(T(19), { "Sugar in water": 0 }),
  [T(20)]: () => judge(T(20), "B"),

  [F(1)]: () => blank(F(1), "Calcium"),
  [F(2)]: () => clues(F(2), "B:0"),
  [F(3)]: () => judge(F(3), "C"),
  [F(4)]: () => sortAt(F(4), { Iron: 0 }),
  [F(5)]: () => blank(F(5), "vitamins are heat-sensitive"),
  [F(6)]: () => judge(F(6), "A"),
  [F(7)]: () => judge(F(7), "B"),
  [F(8)]: () => sortAt(F(8), { Steaming: 0 }),
  [F(9)]: () => judge(F(9), "B"),
  [F(10)]: () => clues(F(10), "A:0,B:0,C:0,D:0,D:1"),
  [F(11)]: () => judge(F(11), "B"),
  [F(12)]: () => blank(F(12), "Goitre"),
  [F(13)]: () => clues(F(13), "C:0,C:1"),
  [F(14)]: () => judge(F(14), "C"),
  [F(15)]: () => judge(F(15), "C"),
  [F(16)]: () => judge(F(16), "B"),
  [F(17)]: () => sortAt(F(17), { "Add iodine solution and check for blue-black color": 0 }),
  [F(18)]: () => clues(F(18), "B:0,B:1"),
  [F(19)]: () => judge(F(19), "C"),
  [F(20)]: () => blank(F(20), "Constipation"),
  [F(21)]: () => deriveCircle(cfg(F(21)), { pick: { i: 2, ii: 1, iii: 1 } }),
  [F(22)]: () => judge(F(22), "C"),
  [F(23)]: () => blank(F(23), "Vitamin D"),
  [F(24)]: () => clues(F(24), "A:0,B:0,C:0,C:1"),
  [F(25)]: () => sortAt(F(25), { "Eating more green leafy vegetables": 0 }),
};

/** Two printed options are both right; honest work names neither. Flagged for the owner. */
const TWO_RIGHT: Record<string, () => { optionId?: string; note?: string }> = {
  // Salt/chalk and vinegar/oil both split soluble and insoluble. Key B as supplied.
  [M(6)]: () => sortAt(M(6), { Salt: 0, Chalk: 1, Oil: 1, Vinegar: 0, "Lemon juice": 0, Sugar: 0, Tea: 0, Coffee: 0 }),
  // Sand + salt and sugar + chalk can both be filtered then evaporated. Key A.
  [S(13)]: () => clues(S(13), "A:0,A:1,B:1,C:1,D:0,D:1"),
};

test("five Class 6 papers in the exam bank", () => {
  assert.deepEqual(NSO6_EXAMS.map((e) => e.questionIds.length), [25, 25, 25, 20, 25]);
  for (const e of NSO6_EXAMS) {
    assert.equal(e.grade, 6);
    assert.ok(SEED_EXAMS.some((x) => x.id === e.id));
    for (const qid of e.questionIds) assert.ok(SEED_QUESTIONS.some((x) => x.id === qid), `${qid} not seeded`);
  }
});

test("answer keys", () => {
  const keys = (p: string) => NSO6_QUESTIONS.filter((x) => x.id.startsWith(`nso6_${p}_`)).map((x) => x.multipleChoiceConfig!.correctOptionId).join("");
  // Supplied key with Q5 corrected A → C.
  assert.equal(keys("sm"), "CCBCCBBBBCDBCACACDCBCCCBC");
  assert.equal(keys("ss"), "BCCCCCBCBDCCACBCACCADBCCC");
  assert.equal(keys("mg"), "ABBCCCBCBCDCBBCCBCBBBBAAB");
  // Supplied key with Q9 corrected C → D.
  assert.equal(keys("s2"), "CDCCCCCCDBCBCCABBBAB");
  // No key came with it; worked out.
  assert.equal(keys("cf"), "BBCCCABCBDBCCCCBCBCBBCCCC");
});

test("every question has an activity and every picture exists", () => {
  for (const x of NSO6_QUESTIONS as Question[]) {
    assert.ok(NSO_ACTIVITY_MAP[x.id], `${x.id} has no activity`);
    const a = x.customConfig!.activity;
    const files = [x.media?.url, ...(a.items ?? []).map((it: { pic?: string }) => it.pic && `/papers/${it.pic}.png`)].filter(Boolean) as string[];
    for (const f of files) assert.ok(existsSync(resolve("public", f.replace(/^\//, ""))), `${x.id}: missing ${f}`);
  }
});

test("doing the working lands on the key", () => {
  assert.equal(Object.keys(WORK).length + Object.keys(TWO_RIGHT).length, 120);
  for (const [qid, run] of Object.entries(WORK)) assert.equal(run().optionId, q(qid).multipleChoiceConfig!.correctOptionId, qid);
});

test("questions with two right options say so instead of picking one", () => {
  for (const [qid, run] of Object.entries(TWO_RIGHT)) {
    const r = run();
    assert.equal(r.optionId, undefined, qid);
    assert.ok(r.note, qid);
  }
});

test("wrong work never lands on the key", () => {
  assert.notEqual(blank(M(5), "Elasticity").optionId, "C");
  // Plastic marked as floating too: two cards in "Floats", no single answer.
  assert.equal(sortAt(T(2), { Iron: 1, Plastic: 0, Water: 2, Wood: 0 }).optionId, undefined);
  // Salt marked not transparent: nothing sits in X.
  assert.equal(
    deriveVenn(cfg(T(6)), opts(T(6)), { in: { Chalk: { sol: 1, tr: 1 }, Copper: { sol: 1, tr: 1 }, Salt: { sol: 0, tr: 1 }, Wood: { sol: 1, tr: 1 } } }).optionId,
    undefined,
  );
  // Steps in the wrong order match no option.
  assert.equal(deriveSlots(cfg(S(20)), { fill: { s1: "Filtration", s2: "Magnetic separation", s3: "Evaporation" } }).optionId, undefined);
  assert.equal(judge(G(1), "AC").optionId, undefined);
  // Vitamin D circled in group (ii): no option reads Iodine, Vitamin D, Tofu.
  assert.equal(deriveCircle(cfg(F(21)), { pick: { i: 2, ii: 2, iii: 1 } }).optionId, undefined);
});
