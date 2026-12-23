import { test } from "node:test";
import assert from "node:assert/strict";
import { IGKO6_EXAMS, IGKO6_QUESTIONS } from "@/data/igko6";
import { IGKO7_EXAMS, IGKO7_QUESTIONS } from "@/data/igko7";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { NSO_ACTIVITY_MAP } from "@/components/activities/nso-play/registry";
import { WORLD } from "@/components/activities/nso-play/worlds/places";
import { deriveSort } from "@/components/activities/nso-play/Sort";
import { deriveJudge } from "@/components/activities/nso-play/Judge";
import { deriveSlots } from "@/components/activities/nso-play/Slots";
import { deriveClues } from "@/components/activities/nso-play/Clues";
import type { Question } from "@/types/question";

const QS = [...IGKO6_QUESTIONS, ...IGKO7_QUESTIONS];
const EXAMS = [...IGKO6_EXAMS, ...IGKO7_EXAMS];

/** Works the activity the right way for the key and returns the option it points to. */
function solve(q: Question): string | undefined {
  const c = q.customConfig!.activity;
  const key = q.multipleChoiceConfig!.correctOptionId!;
  const opts = q.multipleChoiceConfig!.options;
  switch (c.type) {
    case "judge": {
      const v: Record<string, 0 | 1> = {};
      if (c.rule.type === "pattern") c.statements.forEach((s: { id: string }, i: number) => { v[s.id] = c.rule.table[key][i] === "T" ? 0 : 1; });
      else for (const s of c.statements) v[s.id] = (s.opt === key) === (c.rule.type === "pickTrue") ? 0 : 1;
      return deriveJudge(c, { v }).optionId;
    }
    case "sort": {
      const place: Record<string, number> = {};
      for (const it of c.items) place[it.id] = it.opt === key ? c.rule.bin : (c.rule.bin + 1) % c.bins.length;
      return deriveSort(c, opts, { place, cut: {} }).optionId;
    }
    case "clues": {
      const tick = Object.fromEntries(c.clues.map((_: string, i: number) => [`${key}:${i}`, true]));
      return deriveClues(c, { tick }).optionId;
    }
    case "slots": {
      const want: string = c.rule.table[key];
      const fill: Record<string, string> = {};
      if (c.rule.type === "agrees") {
        const [slot, tile] = want.split("=");
        fill[slot] = tile;
        const rest = c.tiles.map((t: { id: string }) => t.id).filter((t: string) => t !== tile);
        c.slots.filter((s: { id: string }) => s.id !== slot).forEach((s: { id: string }, i: number) => { fill[s.id] = rest[i]; });
      } else want.split("|").forEach((t, i) => { fill[c.slots[i].id] = t; });
      return deriveSlots(c, { fill }).optionId;
    }
  }
}

test("IGKO Class 6 and 7: 10 papers, 146 questions, all in the seed", () => {
  assert.equal(EXAMS.length, 10);
  assert.equal(QS.length, 146);
  assert.equal(new Set(QS.map((q) => q.id)).size, QS.length);
  for (const e of EXAMS) assert.ok(SEED_EXAMS.some((x) => x.id === e.id), e.id);
  for (const q of QS) assert.ok(SEED_QUESTIONS.some((x) => x.id === q.id), q.id);
});

test("IGKO: every question has a world and an activity", () => {
  for (const q of QS) {
    assert.ok(NSO_ACTIVITY_MAP[q.id], q.id);
    assert.ok(WORLD[q.id.slice(0, q.id.lastIndexOf("_q"))]?.decor, q.id);
  }
});

test("IGKO: working each activity the right way gives the key", () => {
  for (const q of QS) assert.equal(solve(q), q.multipleChoiceConfig!.correctOptionId, q.id);
});
