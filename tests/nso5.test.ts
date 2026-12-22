import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { NSO5_EXAMS, NSO5_QUESTIONS } from "@/data/nso5";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { NSO_ACTIVITY_MAP } from "@/components/activities/nso-play/registry";
import { deriveSort } from "@/components/activities/nso-play/Sort";
import { deriveJudge } from "@/components/activities/nso-play/Judge";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import { deriveClues } from "@/components/activities/nso-play/Clues";
import { deriveVenn } from "@/components/activities/nso-play/Venn";
import type { Question } from "@/types/question";

const id = (p: string, n: number) => `nso5_${p}_q${String(n).padStart(2, "0")}`;
const q = (qid: string) => NSO5_QUESTIONS.find((x) => x.id === qid)!;
const cfg = (qid: string) => q(qid).customConfig!.activity;
const opts = (qid: string) => q(qid).multipleChoiceConfig!.options;
const sortAt = (qid: string, bins: Record<string, number>) => {
  const place: Record<string, number> = {};
  for (const it of cfg(qid).items) place[it.id] = bins[it.label] ?? 0;
  return deriveSort(cfg(qid), opts(qid), { place, cut: {} }).optionId;
};
/** Venn answers: per subject, the sets it is in (yes); every other set no. */
const venn = (qid: string, inSets: Record<string, string[]>) => {
  const c = cfg(qid);
  const w: Record<string, Record<string, number>> = {};
  for (const [who, sets] of Object.entries(inSets)) w[who] = Object.fromEntries(c.sets.map((s: { id: string }) => [s.id, sets.includes(s.id) ? 0 : 1]));
  return deriveVenn(c, opts(qid), { in: w }).optionId;
};
const A = (n: number) => id("an", n);
const R = (n: number) => id("rp", n);

const WORK: Record<string, () => string | undefined> = {
  [A(1)]: () => deriveClues(cfg(A(1)), { tick: { "D:0": true, "D:1": true, "B:1": true } }).optionId,
  [A(2)]: () => sortAt(A(2), { "Scarlet kingsnake": 1, Chameleon: 0, Ant: 1, "Viceroy butterfly": 1 }),
  [A(3)]: () => sortAt(A(3), { Ant: 1 }),
  [A(4)]: () => deriveJudge(cfg(A(4)), { v: { A: 0, B: 0, C: 1, D: 0 } }).optionId,
  [A(5)]: () => deriveJudge(cfg(A(5)), { v: { i: 0, ii: 0, iii: 1, iv: 0 } }).optionId,
  [A(6)]: () => deriveJudge(cfg(A(6)), { v: { A: 0, B: 1, C: 1, D: 1 } }).optionId,
  [A(7)]: () => deriveSlots(cfg(A(7)), { fill: { a: "Tiger", t: "canines" } }).optionId,
  [A(8)]: () => deriveClues(cfg(A(8)), { tick: { "B:0": true, "B:1": true, "B:2": true, "C:0": true } }).optionId,
  [A(9)]: () => sortAt(A(9), { Penguin: 1, Camel: 0, "Polar bear": 1, Deer: 2 }),
  [A(10)]: () => venn(A(10), { Tadpole: ["gills", "skin"] }),
  [A(11)]: () => deriveSlots(cfg(A(11)), { fill: { A1: "Lungs", A2: "Gills", B1: "Lungs", B2: "Lungs", C1: "Spiracles", C2: "Lungs", D1: "Moist skin", D2: "Spiracles" } }).optionId,
  [A(12)]: () => deriveJudge(cfg(A(12)), { v: { A: 0, B: 0, C: 1 } }).optionId,
  [A(13)]: () => venn(A(13), { Butterfly: [], Frog: ["amphibious", "carnivore"], Toucan: [], Dolphin: ["carnivore"] }),
  [A(14)]: () => deriveJudge(cfg(A(14)), { v: { A: 1, B: 1, C: 1 } }).optionId,
  [A(15)]: () => deriveSlots(cfg(A(15)), { fill: { a: "iii", b: "iv", c: "i", d: "ii" } }).optionId,
  [A(16)]: () => deriveSlots(cfg(A(16)), { fill: { prawn: "P", worm: "Q" } }).optionId,
  [A(17)]: () => sortAt(A(17), { "Reduced sweating": 0, "Thick layer of fur": 1, "Ability to easily climb up and down trees": 1, "Gills to breathe underwater": 1 }),
  [A(18)]: () => sortAt(A(18), { "Large sized ears": 1, "Thick layer of fur": 0, "Ability to breathe through moist skin": 1 }),
  [A(19)]: () => sortAt(A(19), { Rattlesnake: 0, Scorpion: 0, Camel: 0, "Arctic hare": 1, "Snowy owl": 1, Walrus: 1, Penguin: 1 }),
  [A(20)]: () => deriveSlots(cfg(A(20)), { fill: { x: "Salmon", p: "River", q: "Sea" } }).optionId,

  [R(1)]: () => deriveJudge(cfg(R(1)), { v: { A: 1, B: 1, C: 0, D: 1 } }).optionId,
  [R(2)]: () => deriveJudge(cfg(R(2)), { v: { A: 1, B: 1, C: 0, D: 1 } }).optionId,
  [R(3)]: () => deriveClues(cfg(R(3)), { tick: { "C:0": true, "C:1": true, "A:1": true } }).optionId,
  [R(4)]: () => sortAt(R(4), { "Dispersal by water": 0, "Dispersal by animals": 1, "Protection from fire": 1, "Germination in air": 1 }),
  [R(5)]: () => deriveJudge(cfg(R(5)), { v: { A: 1, B: 1, C: 0, D: 1 } }).optionId,
  [R(6)]: () => deriveJudge(cfg(R(6)), { v: { A: 1, B: 1, C: 1, D: 0 } }).optionId,
  [R(7)]: () => sortAt(R(7), { "Sweet potato": 0, Mango: 1, Fern: 2, Bryophyllum: 3 }),
  [R(8)]: () => sortAt(R(8), { Mango: 0, Potato: 1, Bryophyllum: 2, Fern: 3 }),
  [R(9)]: () => sortAt(R(9), { Wings: 0, "Hairy covering": 0, "Hooks or spines": 1, "Lightweight structure": 0 }),
  [R(10)]: () => deriveJudge(cfg(R(10)), { v: { A: 1, B: 1, C: 0, D: 1 } }).optionId,
  [R(11)]: () => deriveSlots(cfg(R(11)), { fill: { co: "Water", ma: "Wind", lo: "Water", xa: "Animals" } }).optionId,
};

test("three Class 5 papers in the exam bank", () => {
  assert.deepEqual(NSO5_EXAMS.map((e) => e.questionIds.length), [20, 11, 5]);
  for (const e of NSO5_EXAMS) {
    assert.equal(e.grade, 5);
    assert.ok(SEED_EXAMS.some((x) => x.id === e.id));
    for (const qid of e.questionIds) assert.ok(SEED_QUESTIONS.some((x) => x.id === qid), `${qid} not seeded`);
  }
});

test("answer keys as worked out", () => {
  const keys = (p: string) => NSO5_QUESTIONS.filter((x) => x.id.startsWith(`nso5_${p}_`)).map((x) => x.multipleChoiceConfig!.correctOptionId).join("");
  assert.equal(keys("an"), "DBCCCACBBBBCBDDCABCC");
  assert.equal(keys("rp"), "CCCDCDDBCCC");
});

test("every question has an activity and every picture exists", () => {
  for (const x of NSO5_QUESTIONS as Question[]) {
    assert.ok(NSO_ACTIVITY_MAP[x.id], `${x.id} has no activity`);
    const a = x.customConfig!.activity;
    const files = [
      x.media?.url,
      ...(x.multipleChoiceConfig?.options ?? []).map((o) => /src="([^"]+)"/.exec(o.visualSvg ?? "")?.[1]),
      ...(a.items ?? []).map((it: { pic?: string }) => it.pic && `/papers/${it.pic}.png`),
    ].filter(Boolean) as string[];
    for (const f of files) assert.ok(existsSync(resolve("public", f.replace(/^\//, ""))), `${x.id}: missing ${f}`);
  }
});

test("doing the working lands on the key, for all 31 questions", () => {
  assert.equal(Object.keys(WORK).length, 31);
  for (const [qid, run] of Object.entries(WORK)) assert.equal(run(), q(qid).multipleChoiceConfig!.correctOptionId, qid);
});

test("wrong work never lands on the key", () => {
  // A tadpole put in "lungs and skin" sits in Y.
  assert.equal(venn(A(10), { Tadpole: ["lungs", "skin"] }), "D");
  // In all three circles: that part has no letter, so no option.
  assert.equal(venn(A(10), { Tadpole: ["lungs", "skin", "gills"] }), undefined);
  // Dolphin also marked amphibious: two animals in X, no single answer.
  assert.equal(venn(A(13), { Butterfly: [], Frog: ["amphibious", "carnivore"], Toucan: [], Dolphin: ["amphibious", "carnivore"] }), undefined);
  // Salmon sent to the sea to hatch: no printed option.
  assert.equal(deriveSlots(cfg(A(20)), { fill: { x: "Salmon", p: "Sea", q: "River" } }).optionId, undefined);
  // Two seeds by water: two printed matches agree, so none is picked.
  assert.equal(deriveSlots(cfg(R(11)), { fill: { co: "Water", ma: "Water", lo: "Water", xa: "Animals" } }).optionId, undefined);
  assert.equal(deriveVenn(cfg(A(10)), opts(A(10)), { in: {} }).optionId, undefined);
});
