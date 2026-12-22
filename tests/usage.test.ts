import { test } from "node:test";
import assert from "node:assert/strict";
import { buildUsageRows, dayOf, dayRange, usageCsv } from "@/lib/usage";

test("days are counted in India time", () => {
  assert.equal(dayOf(new Date("2026-12-21T19:00:00Z")), "2026-12-22"); // 00:30 IST
  assert.deepEqual(dayRange("2026-12-22"), ["2026-12-21T18:30:00.000Z", "2026-12-22T18:30:00.000Z"]);
});

test("the sheet has a row for every student, with their papers and time", () => {
  const kids = [{ id: "a", name: "Aarav", classKey: "6A", rollNo: "1" }, { id: "b", name: "Diya", classKey: "6A", rollNo: "2" }, { id: "c", name: "Ravi", classKey: "6A", rollNo: "3" }];
  const usage = [{ uid: "a", day: "2026-12-22", classKey: "6A", opens: 2, activeSeconds: 600, firstSeenAt: "x", lastSeenAt: "y" }];
  const sittings = [
    { ownerUid: "a", examId: "p1", examTitle: "NSO", status: "submitted", totalTimeSeconds: 3600, timeRemainingSeconds: 0 },
    { ownerUid: "a", examId: "p2", examTitle: "IMO", status: "in_progress", totalTimeSeconds: 3600, timeRemainingSeconds: 3000 },
    { ownerUid: "c", examId: "p1", examTitle: "NSO", status: "submitted", totalTimeSeconds: 3600, timeRemainingSeconds: 2400 },
  ];
  const attempts = [{ ownerUid: "a", examId: "p1", examTitle: "NSO", scoreDisplay: "30/40", totalTimeSpentSeconds: 1500 }];
  const [a, b, c] = buildUsageRows(kids, usage, sittings, attempts);
  assert.equal(a.opened, true);
  assert.equal(a.opens, 2);
  assert.deepEqual(a.papers.map((p) => [p.examId, p.submitted, p.seconds]), [["p1", true, 1500], ["p2", false, 600]]);
  assert.equal(a.paperSeconds, 2100);
  assert.equal(b.opened, false);
  assert.equal(b.papers.length, 0);
  // Submitted on a later day: still shows on the day it was sat, and counts as having opened.
  assert.deepEqual(c.papers.map((p) => [p.submitted, p.seconds]), [[true, 1200]]);
  assert.equal(c.opened, true);
  const csv = usageCsv("2026-12-22", [a], (k) => k, () => "");
  assert.match(csv.split("\r\n")[1], /^2026-12-22,Aarav,6A,1,Yes,2,,,10,2,"NSO \(submitted, 30\/40\); IMO \(in progress\)",35$/);
});

test("a name can't smuggle a spreadsheet formula into the download", () => {
  const [r] = buildUsageRows([{ id: "a", name: "=HYPERLINK(1)" }], [], [], []);
  assert.match(usageCsv("d", [r], (k) => k, () => ""), /\n'=HYPERLINK\(1\)|,'=HYPERLINK/);
});
