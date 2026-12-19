import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { NSO8_EXAMS, NSO8_QUESTIONS } from "@/data/nso8";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { NSO_ACTIVITY_MAP } from "@/components/activities/nso-play/registry";
import { deriveSort } from "@/components/activities/nso-play/Sort";
import { deriveJudge } from "@/components/activities/nso-play/Judge";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import { deriveClues } from "@/components/activities/nso-play/Clues";
import { deriveVenn } from "@/components/activities/nso-play/Venn";
import type { Question } from "@/types/question";

const id = (p: string, n: number) => `nso8_${p}_q${String(n).padStart(2, "0")}`;
const q = (qid: string) => NSO8_QUESTIONS.find((x) => x.id === qid)!;
const cfg = (qid: string) => q(qid).customConfig!.activity;
const opts = (qid: string) => q(qid).multipleChoiceConfig!.options;
const sortAt = (qid: string, bins: Record<string, number>, rest = 1) => {
  const place: Record<string, number> = {};
  for (const it of cfg(qid).items) place[it.id] = bins[it.label] ?? rest;
  return deriveSort(cfg(qid), opts(qid), { place, cut: {} });
};
/** Judge by statement id: listed ids get the second label. */
const marks = (qid: string, second: string) =>
  deriveJudge(cfg(qid), { v: Object.fromEntries(cfg(qid).statements.map((s: { id: string }) => [s.id, second.split(",").includes(s.id) ? 1 : 0])) });
/** pickTrue / pickFalse judges: only `one` stands apart from the rest. */
const only = (qid: string, one: string, pickFalse = false) => marks(qid, pickFalse ? one : "ABCD".replace(one, "").split("").join(","));
const fill = (qid: string, f: Record<string, string>) => deriveSlots(cfg(qid), { fill: f });
const tick = (qid: string, ...cells: string[]) => deriveClues(cfg(qid), { tick: Object.fromEntries(cells.map((c) => [c, true])) });
const [C, M, N, F] = [(n: number) => id("cp", n), (n: number) => id("mo", n), (n: number) => id("cn", n), (n: number) => id("fr", n)];

const WORK: Record<string, () => { optionId?: string }> = {
  [C(1)]: () => fill(C(1), { X: "Cotton", Y: "Mustard" }),
  [C(2)]: () => only(C(2), "B"),
  [C(3)]: () => marks(C(3), "ii,iii,v"),
  [C(4)]: () => only(C(4), "B"),
  [C(5)]: () => only(C(5), "A", true),
  [C(6)]: () => fill(C(6), { Moat: "Traditional", "Sprinkler system": "Modern", Dhekli: "Traditional", "Chain pump": "Traditional", "Drip system": "Modern", Rahat: "Traditional" }),
  [C(7)]: () => fill(C(7), { P: "Butachlor", Q: "Gammaxane" }),
  [C(8)]: () => only(C(8), "B"),
  [C(9)]: () => only(C(9), "B"),
  [C(10)]: () => tick(C(10), "A:0", "A:1", "C:0", "D:0"),
  [M(1)]: () => only(M(1), "C"),
  [M(2)]: () => marks(M(2), "P,Q,R"),
  [M(3)]: () => fill(M(3), { x: "Immunisation" }),
  [M(4)]: () => only(M(4), "C", true),
  [M(5)]: () => marks(M(5), "i,ii,iv"),
  [M(6)]: () => marks(M(6), "i,ii"),
  [M(7)]: () => sortAt(M(7), { "Lactobacillus, Streptococcus": 0 }),
  [M(8)]: () => fill(M(8), { x: "Bacteriophages" }),
  [M(9)]: () => fill(M(9), { X: "Cuscuta", Y: "Rafflesia" }),
  [M(10)]: () => marks(M(10), "I"),
  [N(1)]: () => sortAt(N(1), { "Zoological park": 0 }),
  [N(2)]: () => only(N(2), "D", true),
  [N(3)]: () => only(N(3), "D", true),
  [N(4)]: () => deriveVenn(cfg(N(4)), opts(N(4)), { in: {
    "Gir, Gujarat (Asiatic lions)": { ws: 0, np: 0 },
    "A Karnataka tiger forest": { ws: 1, np: 0 },
    "An Uttarakhand rhino park": { ws: 1, np: 1 },
  } }),
  [N(5)]: () => fill(N(5), { Keoladeo: "Siberian crane", Sundarbans: "Royal Bengal Tiger", "Desert NP": "Chinkara", Kaziranga: "One-horned rhinoceros" }),
  [N(6)]: () => only(N(6), "C"),
  [N(7)]: () => marks(N(7), "i,ii,iv"),
  [N(8)]: () => fill(N(8), { W: "Deforestation", X: "Introduction of exotic species", Y: "Pollution" }),
  [N(9)]: () => tick(N(9), "B:0", "B:1", "C:0", "D:1"),
  [N(10)]: () => sortAt(N(10), { "Sea mink": 0 }),
  [F(1)]: () => only(F(1), "B"),
  [F(2)]: () => only(F(2), "A"),
  [F(3)]: () => fill(F(3), { "Plank I": "Middle", "Plank II": "Least friction", "Plank III": "Most friction" }),
  [F(4)]: () => fill(F(4), { i: "Drag", ii: "Speed", iii: "Shape", iv: "Nature" }),
  [F(5)]: () => fill(F(5), { a: "0", b: "4", c: "10" }),
  [F(6)]: () => tick(F(6), "A:0", "A:1", "D:0"),
  [F(7)]: () => sortAt(F(7), { "Diagram C": 0 }),
  [F(8)]: () => only(F(8), "D"),
  [F(9)]: () => fill(F(9), { on: "roughness", off: "mass" }),
  [F(10)]: () => only(F(10), "B"),
};

test("four Class 8 papers in the exam bank", () => {
  assert.deepEqual(NSO8_EXAMS.map((e) => e.questionIds.length), [10, 10, 10, 10]);
  for (const e of NSO8_EXAMS) {
    assert.equal(e.grade, 8);
    assert.ok(SEED_EXAMS.some((x) => x.id === e.id));
    for (const qid of e.questionIds) assert.ok(SEED_QUESTIONS.some((x) => x.id === qid), `${qid} not seeded`);
  }
});

test("answer keys (worked out; none of the sheets had one)", () => {
  const keys = (p: string) => NSO8_QUESTIONS.filter((x) => x.id.startsWith(`nso8_${p}_`)).map((x) => x.multipleChoiceConfig!.correctOptionId).join("");
  assert.equal(keys("cp"), "ABBBABABBA");
  assert.equal(keys("mo"), "CCBCCBDACC");
  assert.equal(keys("cn"), "ADDACCACBB");
  assert.equal(keys("fr"), "BADBCACDDB");
});

test("every question has an activity and every picture exists", () => {
  for (const x of NSO8_QUESTIONS as Question[]) {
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
  assert.equal(Object.keys(WORK).length, 40);
  for (const [qid, run] of Object.entries(WORK)) assert.equal(run().optionId, q(qid).multipleChoiceConfig!.correctOptionId, qid);
});

test("wrong work never lands on the key", () => {
  assert.equal(fill(F(5), { a: "2", b: "6", c: "12" }).optionId, "A"); // forgot friction
  assert.equal(fill(F(3), { "Plank I": "Most friction", "Plank II": "Middle", "Plank III": "Least friction" }).optionId, "C");
  assert.equal(fill(C(6), { Moat: "Traditional", "Sprinkler system": "Modern", Dhekli: "Modern", "Chain pump": "Traditional", "Drip system": "Modern", Rahat: "Traditional" }).optionId, undefined);
  assert.equal(marks(M(10), "").optionId, "B");
  assert.equal(tick(C(10), "A:0", "A:1", "C:0", "C:1").optionId, undefined);
});
