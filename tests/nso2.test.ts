import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { NSO2_EXAMS, NSO2_QUESTIONS } from "@/data/nso2";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { NSO_ACTIVITY_MAP } from "@/components/activities/nso-play/registry";
import { deriveSort } from "@/components/activities/nso-play/Sort";
import { deriveJudge } from "@/components/activities/nso-play/Judge";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import { deriveCircle } from "@/components/activities/nso-play/Circle";
import { deriveClues } from "@/components/activities/nso-play/Clues";
import { deriveChop } from "@/components/activities/nso-play/Chop";
import { deriveGrid, wordAt } from "@/components/activities/nso-play/Grid";
import { deriveUnscramble } from "@/components/activities/nso-play/Unscramble";
import { deriveFlow } from "@/components/activities/nso-play/Flow";
import type { Question } from "@/types/question";

const q = (id: string) => NSO2_QUESTIONS.find((x) => x.id === id)!;
const cfg = (id: string) => q(id).customConfig!.activity;
const opts = (id: string) => q(id).multipleChoiceConfig!.options;
const keyOf = (id: string) => q(id).multipleChoiceConfig!.correctOptionId;
/** item ids by label → bin */
const sortWorld = (id: string, bins: Record<string, number>) => {
  const place: Record<string, number> = {};
  for (const it of cfg(id).items) place[it.id] = bins[it.label] ?? 0;
  return { place, cut: {} };
};
const spell = (letters: string, target: string) => {
  const used: number[] = [];
  for (const ch of target) used.push([...letters].findIndex((c, i) => c === ch && !used.includes(i)));
  return used;
};

/** The working a student does for each question, and the option it should land on. */
const WORK: Record<string, (id: string) => string | undefined> = {
  nso2_ex_q02: (id) => deriveUnscramble(cfg(id), opts(id), { seq: { B: spell("RPVIGAENE", "GRAPEVINE") }, chosen: "B" }).optionId,
  nso2_ex_q03: (id) => deriveJudge(cfg(id), { v: { i: 1, ii: 1, iii: 0, iv: 0 } }).optionId,
  nso2_ex_q04: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Almond: 1 })).optionId,
  nso2_ex_q05: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Cotton: 1 })).optionId,
  nso2_ex_q06: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Hibiscus: 1, Banana: 0, Mango: 2, Tea: 1 })).optionId,
  nso2_ex_q07: (id) => deriveCircle(cfg(id), { pick: { A: 1, B: 2, C: 0, D: 2 } }).optionId,
  nso2_ex_q08: (id) => deriveJudge(cfg(id), { v: { A: 0, B: 0, C: 1, D: 0 } }).optionId,
  nso2_ex_q09: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Cheese: 1, Butter: 1, Honey: 1, Ghee: 1 })).optionId,
  nso2_ex_q10: (id) =>
    deriveSlots(cfg(id), { fill: { g1: "Herb", g2: "Creeper", A1: "Herb", A2: "Creeper", B1: "Shrub", B2: "Climber", C1: "Shrub", C2: "Creeper", D1: "Water plant", D2: "Climber" } }).optionId,
  nso2_ex_q11: (id) => deriveSlots(cfg(id), { fill: { i: "Stem", ii: "Root" } }).optionId,
  nso2_ex_q12: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Tulsi: 1, Palm: 2 })).optionId,
  nso2_ex_q13: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Silk: 1, Wool: 1 })).optionId,
  nso2_ex_q14: (id) => deriveJudge(cfg(id), { v: { A: 1, B: 0, C: 0, D: 0 } }).optionId,
  nso2_ex_q15: (id) => deriveJudge(cfg(id), { v: { i: 0, ii: 1, iii: 1, iv: 0 } }).optionId,
  nso2_ex_q16: (id) => deriveSlots(cfg(id), { fill: { P: "iii", Q: "v", R: "iv", S: "ii", T: "i" } }).optionId,
  nso2_ex_q17: (id) => deriveCircle(cfg(id), { pick: { I: 2, II: 0, III: 1 } }).optionId,
  nso2_ex_q19: (id) => deriveFlow(cfg(id), { at: { Mango: "P", Bougainvillea: "P", Watermelon: "Q", Banyan: "P", Banana: "R", Gulmohar: "P" } }).optionId,
  nso2_ex_q20: (id) => deriveChop(cfg(id), { seqs: { a: [5, 10, 7], b: [1, 4] }, active: "a", joined: {}, fit: {} }).optionId,

  nso2_y23_q01: (id) => deriveSlots(cfg(id), { fill: { P: "Turnip", Q: "Broccoli" } }).optionId,
  nso2_y23_q02: (id) => deriveJudge(cfg(id), { v: { A: 0, B: 0, C: 0 } }).optionId,
  nso2_y23_q03: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Rice: 1, "Black pepper": 1, Pistachio: 1 })).optionId,
  nso2_y23_q04: (id) => deriveClues(cfg(id), { tick: { "A:1": true, "B:0": true, "B:1": true, "C:1": true, "D:1": true } }).optionId,
  nso2_y23_q05: (id) => deriveClues(cfg(id), { tick: { "A:2": false, "B:0": true, "B:1": true, "B:2": true, "D:0": true } }).optionId,
  nso2_y23_q07: (id) => {
    const rows = cfg(id).rows as string[];
    const found = { "2,2-8,2": { tag: 0 }, "2,4-8,4": { tag: 0 }, "0,1-3,1": { tag: 1 }, "6,3-6,5": { tag: 1 } };
    assert.deepEqual(Object.keys(found).map((k) => wordAt(rows, k)), ["COCONUT", "MUSTARD", "TEAK", "SAL"]);
    return deriveGrid(cfg(id), { found }).optionId;
  },
  nso2_y23_q08: (id) => deriveSlots(cfg(id), { fill: { m: "Fruit", t: "Root" } }).optionId,
  nso2_y23_q09: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Watermelon: 1 })).optionId,
  nso2_y23_q10: (id) => deriveJudge(cfg(id), { v: { A: 0, B: 0, C: 0 } }).optionId,

  nso2_st_q01: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { "Picture B": 1 })).optionId,
  nso2_st_q02: (id) => deriveSlots(cfg(id), { fill: { s: "Herb", m: "Shrub", t: "Tree" } }).optionId,
  nso2_st_q03: (id) => deriveJudge(cfg(id), { v: { A: 0, B: 1, C: 0, D: 0 } }).optionId,
  nso2_st_q04: (id) => deriveJudge(cfg(id), { v: { A: 1, B: 1, C: 0, D: 1 } }).optionId,
  nso2_st_q05: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { "Picture D": 1 })).optionId,
  nso2_st_q06: (id) => deriveJudge(cfg(id), { v: { A: 0, B: 1, C: 0, D: 0 } }).optionId,
  nso2_st_q07: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { "Picture A": 1, "Picture B": 1, "Picture D": 1 })).optionId,
  nso2_st_q08: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { "Picture D": 1 })).optionId,
  nso2_st_q09: (id) => deriveClues(cfg(id), { tick: { "A:0": true, "A:1": true, "D:1": false } }).optionId,
  nso2_st_q10: (id) => deriveClues(cfg(id), { tick: { "B:0": true, "B:1": true, "C:1": true, "D:1": true } }).optionId,

  nso2_sp_q04: (id) => deriveJudge(cfg(id), { v: { A: 0, B: 0, C: 0 } }).optionId,
  nso2_sp_q05: (id) => deriveSort(cfg(id), opts(id), sortWorld(id, { Elephant: 1, Snake: 1, Crocodile: 1 })).optionId,
  nso2_sp_q08: (id) => deriveUnscramble(cfg(id), opts(id), { seq: { A: spell("DLAEERM", "EMERALD") }, chosen: "A" }).optionId,
  nso2_sp_q09: (id) => deriveChop(cfg(id), { seqs: {}, active: "", joined: {}, fit: { A: 1, B: 0, C: 1, D: 1 } }).optionId,
  nso2_sp_q10: (id) => {
    const rows = cfg(id).rows as string[];
    const found = { "0,1-7,1": { desc: "A" }, "1,1-1,5": { desc: "D" }, "2,3-2,5": { desc: "C" } };
    assert.deepEqual(Object.keys(found).map((k) => wordAt(rows, k)), ["ROTATION", "ORBIT", "SEA"]);
    return deriveGrid(cfg(id), { found }).optionId;
  },
};

test("four Class 2 papers, 50 questions, in the exam bank", () => {
  assert.equal(NSO2_EXAMS.length, 4);
  assert.equal(NSO2_QUESTIONS.length, 50);
  for (const e of NSO2_EXAMS) {
    assert.equal(e.grade, 2);
    assert.ok(SEED_EXAMS.some((x) => x.id === e.id), `${e.id} not seeded`);
    for (const id of e.questionIds) assert.ok(SEED_QUESTIONS.some((x) => x.id === id), `${id} not seeded`);
  }
});

test("answer keys as worked out (papers 1–3) and printed (paper 4)", () => {
  const keys = (prefix: string) => NSO2_QUESTIONS.filter((x) => x.id.startsWith(prefix)).map((x) => x.multipleChoiceConfig!.correctOptionId).join("");
  assert.equal(keys("nso2_ex_"), "ABCBDBDCCACBAABCDACC");
  assert.equal(keys("nso2_y23_"), "BDABBDBDCD");
  assert.equal(keys("nso2_st_"), "BCBCDBCDAB");
  assert.equal(keys("nso2_sp_"), "ABCDBDBABB");
});

test("every question has an activity and every picture exists", () => {
  for (const x of NSO2_QUESTIONS as Question[]) {
    assert.ok(NSO_ACTIVITY_MAP[x.id], `${x.id} has no activity`);
    const files = [x.media?.url, ...(x.multipleChoiceConfig?.options ?? []).map((o) => /src="([^"]+)"/.exec(o.visualSvg ?? "")?.[1])].filter(Boolean) as string[];
    for (const f of files) assert.ok(existsSync(resolve("public", f.replace(/^\//, ""))), `${x.id}: missing ${f}`);
  }
});

test("doing the working lands on the key", () => {
  for (const [id, run] of Object.entries(WORK)) assert.equal(run(id), keyOf(id), id);
});

test("nothing is chosen before the student works", () => {
  assert.equal(deriveSort(cfg("nso2_ex_q04"), opts("nso2_ex_q04"), { place: {}, cut: {} }).optionId, undefined);
  assert.equal(deriveJudge(cfg("nso2_ex_q08"), { v: {} }).optionId, undefined);
  assert.equal(deriveGrid(cfg("nso2_sp_q10"), { found: {} }).optionId, undefined);
  // A wrong working lands on a wrong option, never silently on the key.
  assert.equal(deriveSort(cfg("nso2_ex_q04"), opts("nso2_ex_q04"), sortWorld("nso2_ex_q04", { Cumin: 1 })).optionId, "D");
});
