import { test } from "node:test";
import assert from "node:assert/strict";
import { PLANTS, giveOf, isWoody } from "@/components/activities/nso-play/world/plants";

/** The garden plants must behave the way the Class 2 answer key says they do. */
const form = (n: string) => PLANTS[n].form;
const group = (n: string) => (isWoody(n) ? (form(n) === "shrub" ? "Shrub" : "Tree") : form(n) === "climber" ? "Climber" : form(n) === "creeper" ? "Creeper" : form(n) === "lotus" ? "Water plant" : "Herb");
const odd = (names: string[]) => names.filter((n) => names.filter((m) => group(m) === group(n)).length === 1);

test("the push test, the cut and the storm point to the key", () => {
  assert.deepEqual(["Coriander", "Rice", "Spinach", "Cotton"].filter((n) => giveOf(n) < 0.1), ["Cotton"]);
  assert.deepEqual(["Hibiscus", "Banana", "Mango", "Tea"].filter((n) => !isWoody(n)), ["Banana"]);
  assert.deepEqual(["Coriander", "Tulsi", "Mustard", "Palm"].filter((n) => group(n) === "Shrub"), ["Tulsi"]);
  assert.deepEqual([["Grapevine", "Money plant", "Pumpkin"], ["Rose", "Grass", "Mint"], ["Neem", "Banana", "Mango"]].map((g) => odd(g)[0]), ["Pumpkin", "Rose", "Banana"]);
});

test("the paper's hoop is wrong only in group D", () => {
  assert.deepEqual(odd(["Rose", "Mint", "Hibiscus"]), ["Mint"]);
  assert.deepEqual(odd(["Neem", "Mango", "Grapevine"]), ["Grapevine"]);
  assert.deepEqual(odd(["Watermelon", "Grapevine", "Money plant"]), ["Watermelon"]);
  assert.deepEqual(odd(["Coriander", "Spinach", "Tulsi"]), ["Tulsi"]);
});

test("only pair A grows like the pair in the box", () => {
  const kind = (p: string[]) => p.map(group).join();
  const given = kind(["Rice", "Pumpkin"]);
  assert.deepEqual([["Coriander", "Watermelon"], ["Tulsi", "Pea"], ["Rose", "Bottle gourd"], ["Lotus", "Grapevine"]].map((p) => kind(p) === given), [true, false, false, false]);
});
