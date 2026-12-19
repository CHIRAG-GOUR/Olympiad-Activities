/**
 * Reading a class roster (CSV or Excel rows) into students to add.
 *
 * Students sign in with name + roll number + class, so a roster needs Name, Roll Number and
 * Class ("6 Aura", "6A", "VI-B"). A separate Section column and an Email column still work.
 *
 * Accepts the headings people actually use ("Student Name", "Roll No", "Std", "Div"…) and
 * class written as 6, "Class 6", "6th" or "VI". Every problem is reported against its row
 * so a teacher can fix the file rather than guess.
 */

import { rollKey, SCHOOL_SECTIONS } from "@/lib/classes";

export interface RosterEntry {
  /** 1-based row number in the sheet, counting the heading row as 1. */
  row: number;
  name: string;
  /** Normalised by rollKey: what the student types at sign-in. */
  rollNo: string;
  email?: string;
  grade: number;
  section: string;
  schoolName?: string;
}

export interface RosterProblem {
  row: number;
  message: string;
}

export interface ParsedRoster {
  entries: RosterEntry[];
  problems: RosterProblem[];
}

const HEADINGS: Record<keyof Omit<RosterEntry, "row">, string[]> = {
  name: ["name", "student name", "full name", "student", "candidate name"],
  rollNo: ["roll number", "roll no", "rollno", "roll", "roll num", "role number", "role no"],
  email: ["email", "e-mail", "email address", "email id", "mail", "student email"],
  grade: ["class", "grade", "std", "standard", "class number"],
  section: ["section", "sec", "div", "division"],
  schoolName: ["school", "school name"],
};

const normHeading = (h: string) => h.toLowerCase().replace(/[_.]+/g, " ").replace(/\s+/g, " ").trim();

const ROMAN: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };

/** 6, "6", "Class 6", "6th", "VI", "Class VI" → 6. Null when unreadable or outside 1–12. */
export function parseClass(value: unknown): number | null {
  const raw = String(value ?? "").trim().toUpperCase().replace(/^(CLASS|GRADE|STD\.?|STANDARD)\s*/, "");
  if (!raw) return null;
  const roman = ROMAN[raw];
  const n = roman ?? parseInt(raw, 10);
  return Number.isInteger(n) && n >= 1 && n <= 12 ? n : null;
}

/** "Sec aura", "6-B" → "Aura", "B". Only the school's own sections are accepted; blank means no section. */
export function parseSection(value: unknown): string | null {
  let raw = String(value ?? "").trim().toUpperCase();
  if (!raw) return "";
  raw = raw.replace(/^(SECTION|SEC\.?|DIV\.?|DIVISION)\s*/, "").replace(/^\d{1,2}\s*[-/ ]\s*/, "").trim();
  return SCHOOL_SECTIONS.find((s) => s.toUpperCase() === raw) ?? null;
}

/** One "Class" cell holding both: "6 Aura", "6A", "6th-B", "Class VI Neo", "12" → grade and section. */
export function parseClassCell(value: unknown): { grade: number; section: string } | null {
  const raw = String(value ?? "").trim().toUpperCase().replace(/^(CLASS|GRADE|STD\.?|STANDARD)\s*/, "");
  const m = /^(\d{1,2}(?:ST|ND|RD|TH)?|XII|XI|IX|X|VIII|VII|VI|V|IV|III|II|I)(?:\s*[-/ ]\s*|)(.*)$/.exec(raw);
  if (!m) return null;
  const grade = parseClass(m[1]);
  const section = parseSection(m[2]);
  return grade === null || section === null ? null : { grade, section };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Rows as produced by a sheet reader: one object per data row, keyed by heading. */
export function parseRoster(rows: Record<string, unknown>[], defaults: { schoolName?: string } = {}): ParsedRoster {
  const entries: RosterEntry[] = [];
  const problems: RosterProblem[] = [];
  const seen = new Map<string, number>();

  rows.forEach((raw, i) => {
    const row = i + 2; // heading is row 1
    const byField: Partial<Record<keyof typeof HEADINGS, unknown>> = {};
    for (const [heading, value] of Object.entries(raw)) {
      const h = normHeading(heading);
      for (const [field, aliases] of Object.entries(HEADINGS) as [keyof typeof HEADINGS, string[]][]) {
        if (aliases.includes(h) && byField[field] === undefined) byField[field] = value;
      }
    }
    const name = String(byField.name ?? "").trim().replace(/\s+/g, " ");
    const rollNo = rollKey(byField.rollNo);
    const email = String(byField.email ?? "").trim().toLowerCase();
    const classText = String(byField.grade ?? "").trim();
    if (!name && !rollNo && !email && !classText) return; // blank line

    const issues: string[] = [];
    if (!name) issues.push("name is missing");
    if (!rollNo) issues.push("roll number is missing");
    else if (rollNo.length > 20) issues.push(`roll number "${rollNo}" is too long`);
    if (email && !EMAIL.test(email)) issues.push(`"${email}" is not a valid email`);
    // A separate Section column wins; otherwise the Class cell carries both ("6 Aura").
    const hasSection = String(byField.section ?? "").trim() !== "";
    const cls = hasSection
      ? (() => {
          const grade = parseClass(byField.grade);
          const section = parseSection(byField.section);
          if (grade === null) issues.push(`class "${classText || "(blank)"}" must be 1–12`);
          if (section === null) issues.push(`section "${String(byField.section).trim()}" should be one of ${SCHOOL_SECTIONS.join(", ")}`);
          return grade === null || section === null ? null : { grade, section };
        })()
      : parseClassCell(byField.grade);
    if (!hasSection && !cls) issues.push(`class "${classText || "(blank)"}" should look like "6 Aura" or "6A": class 1–12, section one of ${SCHOOL_SECTIONS.join(", ")}`);
    const grade = cls?.grade;
    const section = cls?.section;
    // Students sign in with their roll number within their class, so it must be unique there.
    const who = `${grade}${section}|${rollNo}`;
    if (cls && rollNo && seen.has(who)) issues.push(`same roll number and class as row ${seen.get(who)}`);

    if (issues.length) {
      problems.push({ row, message: issues.join("; ") });
      return;
    }
    seen.set(who, row);
    entries.push({
      row,
      name,
      rollNo,
      ...(email ? { email } : {}),
      grade: grade!,
      section: section!,
      ...(String(byField.schoolName ?? "").trim() || defaults.schoolName
        ? { schoolName: String(byField.schoolName ?? "").trim() || defaults.schoolName }
        : {}),
    });
  });

  return { entries, problems };
}

/** Student ID shown to staff: class, section, then a stable code. */
export function studentCode(s: { id: string; grade?: number | string; section?: string }): string {
  const cls = `${Number(s.grade) || 6}${s.section ? s.section.toUpperCase() : ""}`;
  return `C${cls}-${s.id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase()}`;
}

/** Roll number when there is one, else the older class-and-code ID. */
export const studentRoll = (s: { id: string; rollNo?: string; grade?: number | string; section?: string }) => s.rollNo || studentCode(s);

/** The class-list template teachers fill in: exactly these three columns. */
export const ROSTER_TEMPLATE_ROWS = [
  { Name: "Aarav Sharma", "Roll Number": 1, Class: "6 Aura" },
  { Name: "Diya Patel", "Roll Number": 2, Class: "6 A" },
];
