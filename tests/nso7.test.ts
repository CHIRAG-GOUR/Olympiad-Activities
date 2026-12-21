import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { NSO7_EXAMS, NSO7_QUESTIONS } from "@/data/nso7";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { NSO_ACTIVITY_MAP } from "@/components/activities/nso-play/registry";
import { deriveSort } from "@/components/activities/nso-play/Sort";
import { deriveJudge } from "@/components/activities/nso-play/Judge";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import { deriveClues } from "@/components/activities/nso-play/Clues";
import type { Question } from "@/types/question";

const id = (p: string, n: number) => `nso7_${p}_q${String(n).padStart(2, "0")}`;
const q = (qid: string) => NSO7_QUESTIONS.find((x) => x.id === qid)!;
const cfg = (qid: string) => q(qid).customConfig!.activity;
const opts = (qid: string) => q(qid).multipleChoiceConfig!.options;
const sortAt = (qid: string, bins: Record<string, number>, rest = 1) => {
  const place: Record<string, number> = {};
  for (const it of cfg(qid).items) place[it.id] = bins[it.label] ?? rest;
  return deriveSort(cfg(qid), opts(qid), { place, cut: {} });
};
/** Judge by statement id: listed ids get the second label ("False"/"Incorrect"/...). */
const marks = (qid: string, second: string) =>
  deriveJudge(cfg(qid), { v: Object.fromEntries(cfg(qid).statements.map((s: { id: string }) => [s.id, second.split(",").includes(s.id) ? 1 : 0])) });
const fill = (qid: string, f: Record<string, string>) => deriveSlots(cfg(qid), { fill: f });
const M = (n: number) => id("mt", n);
const E = (n: number) => id("ec", n);

const WORK: Record<string, () => { optionId?: string }> = {
  [M(1)]: () => sortAt(M(1), { "Graph C": 0 }),
  [M(2)]: () => fill(M(2), { up: "200", down: "200" }),
  [M(3)]: () => fill(M(3), { d: "12", t: "20" }),
  [M(4)]: () => fill(M(4), { p: "2", f: "10" }),
  [M(5)]: () => fill(M(5), { n: "4" }),
  [M(6)]: () => sortAt(M(6), { "Graph B": 0 }),
  [M(7)]: () => deriveClues(cfg(M(7)), { tick: { "A:0": true, "C:0": true, "C:1": true } }),
  [M(8)]: () => marks(M(8), "B"),
  [M(9)]: () => fill(M(9), { part: "a quarter", one: "8" }),
  [M(10)]: () => marks(M(10), "4"),
  [E(1)]: () => marks(E(1), "i,ii,iii"),
  [E(2)]: () => fill(E(2), { P: "S", Q: "N", X: "N", Y: "S" }),
  [E(3)]: () => marks(E(3), "A,C,D"),
  [E(4)]: () => marks(E(4), "i"),
  [E(5)]: () => marks(E(5), "D"),
  [E(6)]: () => marks(E(6), "P,R"),
  [E(7)]: () => fill(E(7), { P: "Up", Q: "Down", R: "Up" }),
  [E(8)]: () => marks(E(8), "A,B,D"),
  [E(10)]: () => fill(E(10), { S1: "Closed", S2: "Closed", S3: "Open", S4: "Open", S5: "Closed" }),
};

test("two Class 7 papers in the exam bank", () => {
  assert.deepEqual(NSO7_EXAMS.map((e) => e.questionIds.length), [10, 10]);
  for (const e of NSO7_EXAMS) {
    assert.equal(e.grade, 7);
    assert.ok(SEED_EXAMS.some((x) => x.id === e.id));
    for (const qid of e.questionIds) assert.ok(SEED_QUESTIONS.some((x) => x.id === qid), `${qid} not seeded`);
  }
});

test("answer keys", () => {
  const keys = (p: string) => NSO7_QUESTIONS.filter((x) => x.id.startsWith(`nso7_${p}_`)).map((x) => x.multipleChoiceConfig!.correctOptionId).join("");
  // Sheet: c a c a d b b b c c; Q7's options were missing and are written in order, so C.
  assert.equal(keys("mt"), "CACADBCBCC");
  assert.equal(keys("ec"), "DBBCDABCCA");
});

test("every question has an activity and every picture exists", () => {
  for (const x of NSO7_QUESTIONS as Question[]) {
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

test("doing the working lands on the key", () => {
  assert.equal(Object.keys(WORK).length, 19);
  for (const [qid, run] of Object.entries(WORK)) assert.equal(run().optionId, q(qid).multipleChoiceConfig!.correctOptionId, qid);
});

test("Electric Q9: statements 2 and 4 are false, and the corrected option C says so", () => {
  assert.equal(marks(E(9), "2,4").optionId, "C");
  assert.equal(opts(E(9)).find((o) => o.id === "C")?.text, "1 and 3 only");
});

test("wrong work never lands on the key", () => {
  assert.equal(fill(M(9), { part: "half", one: "4" }).optionId, "A");
  assert.equal(fill(M(2), { up: "200", down: "100" }).optionId, undefined);
  assert.equal(fill(E(10), { S1: "Closed", S2: "Closed", S3: "Open", S4: "Closed", S5: "Closed" }).optionId, undefined);
  assert.equal(marks(E(1), "ii,iii").optionId, "B");
});
