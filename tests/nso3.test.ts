import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { NSO3_EXAMS, NSO3_QUESTIONS } from "@/data/nso3";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { NSO_ACTIVITY_MAP } from "@/components/activities/nso-play/registry";
import { deriveSort } from "@/components/activities/nso-play/Sort";
import { deriveJudge } from "@/components/activities/nso-play/Judge";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import { deriveClues } from "@/components/activities/nso-play/Clues";
import { deriveUnscramble } from "@/components/activities/nso-play/Unscramble";
import { deriveEffect, deriveWebCount, deriveWebTag } from "@/components/activities/nso-play/Web";
import type { Question } from "@/types/question";

const id = (n: number) => `nso3_pa_q${String(n).padStart(2, "0")}`;
const q = (n: number) => NSO3_QUESTIONS.find((x) => x.id === id(n))!;
const cfg = (n: number) => q(n).customConfig!.activity;
const opts = (n: number) => q(n).multipleChoiceConfig!.options;
const sortAt = (n: number, bins: Record<string, number>) => {
  const place: Record<string, number> = {};
  for (const it of cfg(n).items) place[it.id] = bins[it.label] ?? 0;
  return deriveSort(cfg(n), opts(n), { place, cut: {} }).optionId;
};
const spell = (letters: string, target: string) => {
  const used: number[] = [];
  for (const ch of target) used.push([...letters].findIndex((c, i) => c === ch && !used.includes(i)));
  return used;
};

/** Every food chain in a web: paths from a node nothing feeds to a node nothing eats. */
function allChains(edges: string[]) {
  const e = edges.map((x) => x.split(">"));
  const nodes = [...new Set(e.flat())];
  const out: string[] = [];
  const walk = (p: string[]) => {
    const next = e.filter(([a]) => a === p[p.length - 1]).map(([, b]) => b);
    if (!next.length) out.push(p.join(" → "));
    for (const n of next) walk([...p, n]);
  };
  for (const s of nodes.filter((n) => !e.some(([, b]) => b === n))) walk([s]);
  return out;
}

const WORK: Record<number, () => string | undefined> = {
  1: () => sortAt(1, { Snake: 1 }),
  2: () => sortAt(2, { Rat: 2, Cow: 0, Goat: 0, Deer: 0 }),
  3: () => deriveClues(cfg(3), { tick: { "C:0": true, "C:1": true, "A:0": true } }).optionId,
  4: () => deriveJudge(cfg(4), { v: { A: 0, B: 0, C: 1 } }).optionId,
  5: () => sortAt(5, { Carrot: 0, Ginger: 1, Spinach: 2, Mango: 3 }),
  6: () => deriveClues(cfg(6), { tick: { "B:0": true, "B:1": true } }).optionId,
  7: () => deriveJudge(cfg(7), { v: { A: 1, B: 1, C: 0 } }).optionId,
  8: () => sortAt(8, { a: 0, b: 0, c: 0, d: 0 }),
  10: () => sortAt(10, { P: 0, Q: 1, R: 0, S: 0 }),
  11: () => sortAt(11, { Garlic: 1 }),
  12: () => deriveJudge(cfg(12), { v: { A: 0, B: 0, C: 0 } }).optionId,
  13: () => deriveUnscramble(cfg(13), opts(13), { seq: { word: spell("AEWRTMORH", "EARTHWORM") }, chosen: "D" }).optionId,
  14: () => deriveSlots(cfg(14), { fill: { a: "2", b: "3", c: "1", d: "3", e: "2" } }).optionId,
  15: () => deriveJudge(cfg(15), { v: { A: 0, B: 0, C: 1 } }).optionId,
  16: () => deriveSlots(cfg(16), { fill: { d: "Guava", e: "Round", f: "Peepal", g: "Needle-shaped" } }).optionId,
  17: () => sortAt(17, { Air: 0, Food: 1, Water: 2 }),
  18: () => deriveWebCount(cfg(18), opts(18), { chains: allChains(cfg(18).edges), path: [] }).optionId,
  19: () => deriveWebTag(cfg(19), { tag: { a: 0, h: 0, b: 1, c: 1, i: 2, d: 3, e: 3, f: 3, g: 3 } }).optionId,
  20: () => deriveEffect(cfg(20), { dir: { Plant: 1, Caterpillar: 0, Lizard: 0 } }).optionId,
};

test("Class 3 paper, 20 questions, in the exam bank", () => {
  assert.equal(NSO3_EXAMS.length, 1);
  assert.equal(NSO3_QUESTIONS.length, 20);
  const e = NSO3_EXAMS[0];
  assert.equal(e.grade, 3);
  assert.ok(SEED_EXAMS.some((x) => x.id === e.id));
  for (const qid of e.questionIds) assert.ok(SEED_QUESTIONS.some((x) => x.id === qid), `${qid} not seeded`);
  assert.deepEqual(e.sections?.map((s) => s.questionIds.length), [15, 5]);
});

test("answer key as worked out", () => {
  assert.equal(NSO3_QUESTIONS.map((x) => x.multipleChoiceConfig!.correctOptionId).join(""), "CACDBBCDBCBDDADBAADB");
});

test("every question has an activity and every picture exists", () => {
  for (const x of NSO3_QUESTIONS as Question[]) {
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

test("the food web has 9 chains, all from a or h", () => {
  const chains = allChains(cfg(18).edges);
  assert.equal(chains.length, 9);
  assert.ok(chains.every((c) => c.startsWith("a") || c.startsWith("h")));
});

test("doing the working lands on the key (Q9 is a drawn scene, checked in the browser)", () => {
  for (const [n, run] of Object.entries(WORK)) assert.equal(run(), q(Number(n)).multipleChoiceConfig!.correctOptionId, `Q${n}`);
});

test("nothing is chosen before the student works, and wrong work never lands on the key", () => {
  assert.equal(deriveWebCount(cfg(18), opts(18), { chains: [], path: [] }).optionId, undefined);
  assert.equal(deriveWebTag(cfg(19), { tag: { a: 0 } }).optionId, undefined);
  assert.equal(deriveEffect(cfg(20), { dir: {} }).optionId, undefined);
  assert.equal(deriveUnscramble(cfg(13), opts(13), { seq: {}, chosen: "D" }).optionId, undefined);
  // Sparrows fall and the caterpillars are left "the same": statements 1 and 3 → option A.
  assert.equal(deriveEffect(cfg(20), { dir: { Plant: 1, Caterpillar: 2, Lizard: 1 } }).optionId, "A");
  // Five chains found is no printed option.
  assert.equal(deriveWebCount(cfg(18), opts(18), { chains: allChains(cfg(18).edges).slice(0, 5), path: [] }).optionId, undefined);
  // Food left in the deadly box as well as air → option B.
  assert.equal(sortAt(17, { Air: 0, Food: 0, Water: 2 }), "B");
});
