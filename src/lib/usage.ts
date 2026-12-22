/**
 * Daily usage sheet: who opened the dashboard, which papers they sat, and for how long.
 * Days are counted in India time, so a sitting at 11 pm belongs to that school day.
 */

const IST = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });

/** The school day a moment falls on, as "2026-12-22". */
export const dayOf = (d: Date) => IST.format(d);

/** Start and end of a school day, as ISO times, for range queries on ISO timestamps. */
export function dayRange(day: string): [string, string] {
  const start = new Date(`${day}T00:00:00+05:30`);
  return [start.toISOString(), new Date(start.getTime() + 86_400_000).toISOString()];
}

/** One student's day on the dashboard: /usage/{uid}__{day}, written by the student's own browser. */
export interface UsageDay {
  uid: string;
  day: string;
  classKey: string;
  /** Times the dashboard was opened (one per browser tab). */
  opens: number;
  /** Seconds the dashboard was open and on screen. */
  activeSeconds: number;
  firstSeenAt: string;
  lastSeenAt: string;
}

/** A paper as the sheet needs it, from a sitting (started) or an attempt (submitted). */
export interface PaperLine {
  examId: string;
  title: string;
  submitted: boolean;
  seconds: number;
  score?: string;
}

export interface Pupil {
  id: string;
  name: string;
  classKey?: string;
  rollNo?: string;
}

export interface SittingLite {
  ownerUid?: string;
  studentId?: string;
  examId: string;
  examTitle?: string;
  status?: string;
  startedAt?: string;
  lastSavedAt?: string;
  totalTimeSeconds?: number;
  timeRemainingSeconds?: number;
}

export interface AttemptLite {
  ownerUid?: string;
  examId: string;
  examTitle?: string;
  scoreDisplay?: string;
  totalTimeSpentSeconds?: number;
}

export interface UsageRow {
  student: Pupil;
  opened: boolean;
  opens: number;
  firstSeenAt?: string;
  lastSeenAt?: string;
  activeSeconds: number;
  papers: PaperLine[];
  paperSeconds: number;
}

/** Seconds spent in a sitting that may still be open: the timer used, or the time between start and last save. */
function sittingSeconds(s: SittingLite): number {
  if (typeof s.totalTimeSeconds === "number" && typeof s.timeRemainingSeconds === "number") return Math.max(0, s.totalTimeSeconds - s.timeRemainingSeconds);
  const a = Date.parse(s.startedAt ?? "");
  const b = Date.parse(s.lastSavedAt ?? "");
  return a && b && b > a ? Math.round((b - a) / 1000) : 0;
}

/**
 * Every student gets a row, opened or not. A paper submitted that day counts with its own
 * time; a paper started that day and not yet submitted shows as in progress.
 */
export function buildUsageRows(students: Pupil[], usage: UsageDay[], sittings: SittingLite[], attempts: AttemptLite[]): UsageRow[] {
  const days = new Map(usage.map((u) => [u.uid, u]));
  const papers = new Map<string, Map<string, PaperLine>>();
  const linesOf = (uid: string) => papers.get(uid) ?? papers.set(uid, new Map()).get(uid)!;
  // Submissions first: two submissions of one paper on a day add up.
  for (const a of attempts) {
    if (!a.ownerUid) continue;
    const mine = linesOf(a.ownerUid);
    const seconds = Math.max(0, a.totalTimeSpentSeconds ?? 0);
    const had = mine.get(a.examId);
    mine.set(a.examId, { examId: a.examId, title: a.examTitle || a.examId, submitted: true, seconds: (had?.seconds ?? 0) + seconds, score: a.scoreDisplay ?? had?.score });
  }
  // Then sittings started this day whose paper isn't already listed (still open, or submitted on a later day).
  for (const s of sittings) {
    const uid = s.ownerUid ?? s.studentId;
    if (!uid) continue;
    const mine = linesOf(uid);
    if (!mine.has(s.examId)) mine.set(s.examId, { examId: s.examId, title: s.examTitle || s.examId, submitted: s.status === "submitted", seconds: sittingSeconds(s) });
  }

  return students.map((student) => {
    const u = days.get(student.id);
    const list = [...(papers.get(student.id)?.values() ?? [])];
    return {
      student,
      opened: !!u || list.length > 0,
      opens: u?.opens ?? 0,
      firstSeenAt: u?.firstSeenAt,
      lastSeenAt: u?.lastSeenAt,
      activeSeconds: u?.activeSeconds ?? 0,
      papers: list,
      paperSeconds: list.reduce((n, p) => n + p.seconds, 0),
    };
  });
}

/** 3725 → "1 h 2 min"; under a minute → "0 min". */
export function minutes(seconds: number): string {
  const m = Math.round(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

const cell = (v: string | number) => {
  const s = String(v);
  // Quote anything with a comma, quote or line break; neutralise formula starters for spreadsheets.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** The sheet as CSV, which opens in Excel and Google Sheets. */
export function usageCsv(day: string, rows: UsageRow[], classOf: (key: string) => string, time: (iso?: string) => string): string {
  const head = ["Date", "Student", "Class", "Roll no", "Opened dashboard", "Times opened", "First seen", "Last seen", "Minutes on dashboard", "Papers taken", "Papers", "Minutes in papers"];
  const body = rows.map((r) => [
    day,
    r.student.name,
    r.student.classKey ? classOf(r.student.classKey) : "",
    r.student.rollNo ?? "",
    r.opened ? "Yes" : "No",
    r.opens,
    time(r.firstSeenAt),
    time(r.lastSeenAt),
    Math.round(r.activeSeconds / 60),
    r.papers.length,
    r.papers.map((p) => `${p.title} (${p.submitted ? `submitted${p.score ? `, ${p.score}` : ""}` : "in progress"})`).join("; "),
    Math.round(r.paperSeconds / 60),
  ]);
  return [head, ...body].map((line) => line.map(cell).join(",")).join("\r\n");
}
