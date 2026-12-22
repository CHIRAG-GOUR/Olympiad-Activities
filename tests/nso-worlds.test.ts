import { test } from "node:test";
import assert from "node:assert/strict";
import { NSO2_QUESTIONS } from "@/data/nso2";
import { NSO3_QUESTIONS } from "@/data/nso3";
import { NSO5_QUESTIONS } from "@/data/nso5";
import { NSO6_QUESTIONS } from "@/data/nso6";
import { NSO8_QUESTIONS } from "@/data/nso8";
import { NSO9_QUESTIONS } from "@/data/nso9";
import { EXPERIMENTS } from "@/components/activities/nso-play/worlds/experiments";
import { WORLD } from "@/components/activities/nso-play/worlds/places";
import { takes, type Part } from "@/components/activities/nso-play/worlds/labs";

const BUILT = ["sort", "slots", "judge", "clues", "venn", "circle", "web", "effect", "unscramble", "lightBox", "days", "queue", "squares", "wind", "sign", "chop", "grid", "reason"];
const HAND = ["nso2_ex", "nso2_y23", "nso2_st"];
const all = [...NSO2_QUESTIONS, ...NSO3_QUESTIONS, ...NSO5_QUESTIONS, ...NSO6_QUESTIONS, ...NSO8_QUESTIONS, ...NSO9_QUESTIONS];
const paper = (id: string) => id.slice(0, id.lastIndexOf("_q"));

test("every question outside the hand-built papers has a world and a kind the engine builds", () => {
  for (const q of all.filter((q) => !HAND.includes(paper(q.id)))) {
    assert.ok(WORLD[paper(q.id)], `${q.id} has no world`);
    assert.ok(BUILT.includes((q.customConfig?.activity as { type: string }).type), `${q.id} kind`);
  }
});

test("every experiment belongs to a real question outside the hand-built papers", () => {
  const ids = new Set(all.filter((q) => !HAND.includes(paper(q.id))).map((q) => q.id));
  for (const id of Object.keys(EXPERIMENTS)) assert.ok(ids.has(id), id);
});

test("separation steps take out the right parts", () => {
  const mix: Part[] = [["Iron", "", "m"], ["Sand", "", "s"], ["Salt", "", "d"], ["Water", "", "w"]];
  assert.deepEqual(takes("Magnet", mix, [0, 1, 2, 3]), [0]);
  assert.deepEqual(takes("Filter", mix, [1, 2, 3]), [1]);
  assert.deepEqual(takes("Heat", mix, [2, 3]), [3]);
  assert.deepEqual(takes("Settle and pour", mix, [1, 2, 3]), [2, 3]);
  assert.deepEqual(takes("Filter", [["Sand", "", "s"]], [0]), []);
  assert.deepEqual(takes("Settle and pour", [["Water", "", "w"], ["Oil", "", "f"]], [0, 1]), [1]);
});
