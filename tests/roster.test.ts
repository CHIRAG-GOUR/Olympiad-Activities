import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRoster, parseClass, parseSection, parseClassCell, studentCode } from "@/lib/students/roster";
import { rollKey } from "@/lib/classes";

test("reads the headings people actually use", () => {
  const { entries, problems } = parseRoster([
    { "Student Name": " Aarav  Sharma ", "Roll No.": " 07 ", "E-mail": "Aarav@School.org", Std: "Class 6", Div: "a" },
    { Name: "Diya Patel", "Roll Number": 8, Grade: "VII", Section: "Sec B" },
  ]);
  assert.equal(problems.length, 0);
  assert.deepEqual(entries[0], { row: 2, name: "Aarav Sharma", rollNo: "7", email: "aarav@school.org", grade: 6, section: "A" });
  assert.equal(entries[1].grade, 7);
  assert.equal(entries[1].section, "B");
  assert.equal(entries[1].email, undefined);
});

test("every bad row is reported with its row number", () => {
  const { entries, problems } = parseRoster([
    { Name: "Ok Student", Roll: 1, Email: "ok@school.org", Class: 6, Section: "A" },
    { Name: "", Roll: 2, Email: "noname@school.org", Class: 6, Section: "A" },
    { Name: "Bad Email", Roll: 3, Email: "not-an-email", Class: 6, Section: "A" },
    { Name: "Bad Class", Roll: 4, Email: "c@school.org", Class: 14, Section: "A" },
    { Name: "Other Student", Roll: "01", Class: 6, Section: "a" },
    { Name: "Ok Student", Roll: 1, Class: 6, Section: "B" },
    { Name: "No Roll", Class: 6, Section: "B" },
  ]);
  assert.deepEqual(entries.map((e) => e.row), [2, 7]);
  assert.deepEqual(problems.map((p) => p.row), [3, 4, 5, 6, 8]);
  assert.match(problems[3].message, /same roll number and class as row 2/);
  assert.match(problems[4].message, /roll number is missing/);
});

test("blank lines are ignored", () => {
  const { entries, problems } = parseRoster([{ Name: "", Email: "", Class: "" }, { Name: "A", "Roll Number": 1, Class: 6 }]);
  assert.equal(entries.length, 1);
  assert.equal(problems.length, 0);
});

test("class and section parsing", () => {
  assert.equal(parseClass("6th"), 6);
  assert.equal(parseClass("XII"), 12);
  assert.equal(parseClass("Grade 8"), 8);
  assert.equal(parseClass("13"), null);
  assert.equal(parseSection("6-C"), "C");
  assert.equal(parseSection(""), "");
  assert.equal(parseSection("Section Rose Garden"), null);
  assert.equal(parseSection("sec aura"), "Aura");
  assert.equal(parseSection("NEXA"), "Nexa");
  assert.equal(parseSection("6-zen"), "Zen");
  assert.equal(parseSection("E"), null, "only the school's sections are accepted");
});

test("student IDs carry class and section", () => {
  assert.equal(studentCode({ id: "KTou4bjGXZgUe2EH", grade: 6, section: "b" }), "C6B-KTOU4B");
  assert.equal(studentCode({ id: "abc", grade: 7 }), "C7-ABC");
});

test("the three-column template: Name, Roll Number, Class", () => {
  const { entries, problems } = parseRoster([
    { Name: "Aarav Sharma", "Roll Number": 1, Class: "6 Aura" },
    { Name: "Diya Patel", "Roll Number": 2, Class: "6A" },
    { Name: "Kabir Rao", "Role Number": "3", Class: "Class XII - Nexa" },
    { Name: "Meera Iyer", "Roll Number": 4, Class: "6 Rose" },
  ]);
  assert.deepEqual(
    entries.map((e) => [e.name, e.rollNo, e.grade, e.section]),
    [["Aarav Sharma", "1", 6, "Aura"], ["Diya Patel", "2", 6, "A"], ["Kabir Rao", "3", 12, "Nexa"]]
  );
  assert.deepEqual(problems.map((p) => p.row), [5]);
  assert.match(problems[0].message, /should look like "6 Aura"/);
});

test("class cells and roll numbers", () => {
  assert.deepEqual(parseClassCell("6 Aura"), { grade: 6, section: "Aura" });
  assert.deepEqual(parseClassCell("10-zen"), { grade: 10, section: "Zen" });
  assert.deepEqual(parseClassCell("6th B"), { grade: 6, section: "B" });
  assert.deepEqual(parseClassCell("VIA"), { grade: 6, section: "A" });
  assert.deepEqual(parseClassCell("12"), { grade: 12, section: "" });
  assert.equal(parseClassCell("13 A"), null);
  assert.equal(parseClassCell("6 Rose"), null);
  assert.equal(rollKey(" 007 "), "7");
  assert.equal(rollKey("0"), "0");
  assert.equal(rollKey("a 12"), "A12");
});
