import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { normName, classKeyOf } from "@/lib/classes";

// The roster is saved by the app and matched by the studentLogin function: both must agree.
const server = createRequire(resolve("functions/package.json"))("./accounts.js");

test("the app and the sign-in function spell names and classes the same way", () => {
  for (const name of ["  Aarav   SHARMA ", "Aarav-Sharma.", "Kumawat, Kaushalya", "Ånya O'Brien", "Riya  K."]) {
    assert.equal(normName(name), server.normName(name), name);
  }
  for (const [g, s] of [[6, "a"], ["6", " b "], [6, ""], [13, "A"], ["x", "A"], [7, "B-2"]] as const) {
    assert.equal(classKeyOf(g, s), server.classKeyOf(g, s), `${g}/${s}`);
  }
});
