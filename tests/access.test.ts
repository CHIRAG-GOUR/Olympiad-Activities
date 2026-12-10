import { test } from "node:test";
import assert from "node:assert/strict";
import {
  grantsAccess,
  grantsFor,
  attemptLimitFrom,
  normalizeMaxAttempts,
  mayStartSitting,
  attemptsLeft,
  type PaperGrant,
} from "@/lib/exam/access";

const grant = (over: Partial<PaperGrant> = {}): PaperGrant => ({
  teacherId: "t6a",
  examId: "p1",
  openClasses: [],
  allowedStudentIds: [],
  maxAttempts: null,
  ...over,
});

const priya = { id: "uid_priya", classKey: "6A" };
const rohan = { id: "uid_rohan", classKey: "7B" };

test("a paper open to a class is open to every student of that class, and only them", () => {
  const g = grant({ openClasses: ["6A"] });
  assert.equal(grantsAccess(g, priya), true);
  assert.equal(grantsAccess(g, rohan), false);
});

test("a locked paper is closed unless the student was allowed by name", () => {
  assert.equal(grantsAccess(grant(), priya), false);
  assert.equal(grantsAccess(grant({ allowedStudentIds: ["uid_rohan"] }), rohan), true);
  assert.equal(grantsAccess(grant({ allowedStudentIds: ["uid_rohan"] }), priya), false);
});

test("only settings for the asked paper count", () => {
  const all = [grant({ examId: "p1", openClasses: ["6A"] }), grant({ examId: "p2", teacherId: "t2", openClasses: ["6A"] })];
  assert.deepEqual(grantsFor(all, "p1", priya).map((g) => g.examId), ["p1"]);
});

test("retakes: the most generous teacher wins; no teacher means no sitting", () => {
  assert.equal(attemptLimitFrom([]), 0);
  assert.equal(attemptLimitFrom([grant({ maxAttempts: 1 })]), 1);
  assert.equal(attemptLimitFrom([grant({ maxAttempts: 1 }), grant({ maxAttempts: 3 })]), 3);
  assert.equal(attemptLimitFrom([grant({ maxAttempts: 1 }), grant({ maxAttempts: null })]), null);
});

test("attempt limits: 1–10, anything else unlimited", () => {
  assert.equal(normalizeMaxAttempts(3), 3);
  assert.equal(normalizeMaxAttempts("10"), 10);
  assert.equal(normalizeMaxAttempts(25), 10);
  assert.equal(normalizeMaxAttempts(0), null);
  assert.equal(normalizeMaxAttempts(null), null);
  assert.equal(normalizeMaxAttempts(undefined), null);
  assert.equal(normalizeMaxAttempts("unlimited"), null);
});

test("a student may start a sitting only while attempts remain; staff are never limited", () => {
  assert.equal(mayStartSitting(2, 0), true);
  assert.equal(mayStartSitting(2, 1), true);
  assert.equal(mayStartSitting(2, 2), false);
  assert.equal(mayStartSitting(null, 50), true);
  assert.equal(mayStartSitting(1, 5, true), true);
  assert.equal(attemptsLeft(3, 1), 2);
  assert.equal(attemptsLeft(3, 7), 0);
  assert.equal(attemptsLeft(null, 7), null);
});
