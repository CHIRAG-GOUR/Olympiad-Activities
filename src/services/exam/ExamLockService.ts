"use client";

import { db, isRealFirebaseConfigured } from "@/services/firebase/config";
import { doc, setDoc, onSnapshot, collection, query, where, type Unsubscribe } from "firebase/firestore";
import { logError, logWarn } from "@/lib/logger";
import { getViewer, onViewerChange, seesAllClasses } from "@/lib/auth/viewer";
import { fetchClasses } from "@/lib/classes";
import {
  MAX_ATTEMPT_CHOICES,
  normalizeMaxAttempts,
  grantsFor,
  attemptLimitFrom,
  type AssignedStudent,
  type StudentIdentity,
  type PaperGrant,
} from "@/lib/exam/access";

export { MAX_ATTEMPT_CHOICES, normalizeMaxAttempts };
export type { AssignedStudent, StudentIdentity, PaperGrant };

const GRANT_CACHE = "olympiad_grants_v1:";

/**
 * Paper access, per teacher.
 *
 * Each teacher has her own setting per paper in `exam_access/<teacherUid>__<examId>`:
 * which of her classes it is open to, which students she allowed by name, how many
 * sittings, and a due date. Two teachers sharing a class never touch each other's settings.
 *
 * - A teacher (or admin) listens to her own settings and changes them.
 * - A student listens to the settings that open a paper to her class or to her by name.
 *   A paper with no such setting is closed to her.
 */
class ExamLockServiceClass {
  private listeners = new Set<() => void>();
  /** Staff: my settings, by examId. */
  private mine = new Map<string, PaperGrant>();
  /** Student: settings that open papers to me, by document id. */
  private grants = new Map<string, PaperGrant>();
  private classKeys: string[] = [];
  private unsubs: Unsubscribe[] = [];
  private ready = false;
  private readyResolve: (() => void) | null = null;
  private readyPromise: Promise<void> = new Promise((r) => (this.readyResolve = r));

  constructor() {
    if (typeof window !== "undefined") {
      onViewerChange(() => this.connect());
      this.connect();
    }
  }

  private markReady() {
    if (this.ready) return;
    this.ready = true;
    this.readyResolve?.();
  }

  private resetReady() {
    this.ready = false;
    this.readyPromise = new Promise((r) => (this.readyResolve = r));
  }

  private notify() {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch (e) {
        logWarn("UNHANDLED_UI_ERROR", { operation: "exam_access.notify" }, e);
      }
    });
  }

  private connect() {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    this.mine.clear();
    this.grants.clear();
    this.classKeys = [];
    this.resetReady();
    this.notify();

    const viewer = getViewer();
    if (!viewer || !isRealFirebaseConfigured || !db) {
      this.markReady();
      return;
    }
    const col = collection(db, "exam_access");
    const fail = (operation: string) => (err: unknown) => {
      logWarn("FIRESTORE_QUERY_FAILED", { operation }, err);
      this.markReady();
      this.notify();
    };

    if (viewer.role === "STUDENT") {
      this.loadCachedGrants(viewer.uid);
      // Two listeners, because the rules allow a student exactly these two reads.
      const byClass = new Map<string, PaperGrant>();
      const byName = new Map<string, PaperGrant>();
      let seen = 0;
      const merge = () => {
        this.grants = new Map([...byClass, ...byName]);
        this.saveCachedGrants(viewer.uid);
        if (seen >= 2) this.markReady();
        this.notify();
      };
      const listen = (q: ReturnType<typeof query>, into: Map<string, PaperGrant>, op: string) => {
        let first = true;
        return onSnapshot(
          q,
          (snap) => {
            into.clear();
            snap.forEach((d) => into.set(d.id, toGrant(d.data() as Record<string, unknown>)));
            if (first) {
              first = false;
              seen += 1;
            }
            merge();
          },
          fail(op)
        );
      };
      if (viewer.classKey) this.unsubs.push(listen(query(col, where("openClasses", "array-contains", viewer.classKey)), byClass, "exam_access.byClass"));
      else seen += 1;
      this.unsubs.push(listen(query(col, where("allowedStudentIds", "array-contains", viewer.uid)), byName, "exam_access.byName"));
      return;
    }

    // Staff: my own settings, and the classes I may open papers for.
    this.classKeys = viewer.classes;
    if (seesAllClasses(viewer)) {
      fetchClasses()
        .then((list) => {
          this.classKeys = list.map((c) => c.key);
          this.notify();
        })
        .catch((err) => logWarn("FIRESTORE_QUERY_FAILED", { operation: "classes.list" }, err));
    }
    this.unsubs.push(
      onSnapshot(
        query(col, where("teacherId", "==", viewer.uid)),
        (snap) => {
          this.mine.clear();
          snap.forEach((d) => {
            const g = toGrant(d.data());
            this.mine.set(g.examId, g);
          });
          this.markReady();
          this.notify();
        },
        fail("exam_access.mine")
      )
    );
  }

  private loadCachedGrants(uid: string) {
    try {
      const raw = localStorage.getItem(GRANT_CACHE + uid);
      if (raw) this.grants = new Map(Object.entries(JSON.parse(raw) as Record<string, PaperGrant>));
    } catch {
      // no cache: wait for the server
    }
  }

  private saveCachedGrants(uid: string) {
    try {
      localStorage.setItem(GRANT_CACHE + uid, JSON.stringify(Object.fromEntries(this.grants)));
    } catch {
      // private mode: works online, just not across an offline reload
    }
  }

  /** Resolves when settings have arrived, or after `timeoutMs` with what this device last saw. */
  whenReady(timeoutMs = 4000): Promise<void> {
    if (this.ready) return Promise.resolve();
    return Promise.race([this.readyPromise, new Promise<void>((r) => setTimeout(r, timeoutMs))]);
  }

  isReady(): boolean {
    return this.ready;
  }

  subscribe(callback: () => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private isStudentViewer() {
    return getViewer()?.role === "STUDENT";
  }

  private myGrants(examId: string, student?: StudentIdentity): PaperGrant[] {
    const v = getViewer();
    const me: StudentIdentity = { id: student?.id || v?.uid, classKey: student?.classKey || v?.classKey };
    return grantsFor([...this.grants.values()], examId, me);
  }

  /* ── Teacher side ───────────────────────────────────────── */

  /** Classes this teacher may open papers for. */
  myClasses(): string[] {
    return [...this.classKeys];
  }

  private own(examId: string): PaperGrant {
    return (
      this.mine.get(examId) ?? {
        teacherId: getViewer()?.uid ?? "",
        examId,
        openClasses: [],
        allowedStudentIds: [],
        allowedStudents: [],
        maxAttempts: null,
        dueDate: null,
        cohorts: [],
      }
    );
  }

  /** Locked = closed to every class (for a student: not open to them at all). */
  isExamLocked(examId: string): boolean {
    if (!examId) return true;
    if (this.isStudentViewer()) return this.myGrants(examId).length === 0;
    return this.own(examId).openClasses.length === 0;
  }

  /** Classes this teacher opened the paper to, e.g. ["6A"]. */
  getVisibleClasses(examId: string): string[] {
    return examId ? [...this.own(examId).openClasses] : [];
  }

  isExamVisibleToClass(examId: string, classKey: string): boolean {
    return this.getVisibleClasses(examId).includes(classKey);
  }

  getAssignedStudents(examId: string): string[] {
    return examId ? [...this.own(examId).allowedStudentIds] : [];
  }

  getAssignedStudentRecords(examId: string): AssignedStudent[] {
    return examId ? [...(this.own(examId).allowedStudents ?? [])] : [];
  }

  getAssignedCohorts(examId: string): string[] {
    return examId ? [...(this.own(examId).cohorts ?? [])] : [];
  }

  getDueDate(examId: string): string | null {
    if (!examId) return null;
    if (this.isStudentViewer()) {
      const dates = this.myGrants(examId).map((g) => g.dueDate).filter((d): d is string => Boolean(d)).sort();
      return dates[0] ?? null;
    }
    return this.own(examId).dueDate ?? null;
  }

  /** Sittings allowed. For a student: the most generous of the teachers who gave it. */
  getMaxAttempts(examId: string): number | null {
    if (!examId) return null;
    if (this.isStudentViewer()) return attemptLimitFrom(this.myGrants(examId));
    return this.own(examId).maxAttempts;
  }

  /** Writes my whole setting for a paper. On failure the screen goes back to the saved state. */
  private async save(examId: string, patch: Partial<PaperGrant>, operation: string): Promise<void> {
    const viewer = getViewer();
    if (!viewer || viewer.role === "STUDENT") throw new Error("Only staff can change paper access.");
    const before = this.mine.get(examId);
    const next: PaperGrant = { ...this.own(examId), ...patch, teacherId: viewer.uid, examId, updatedAt: new Date().toISOString() };
    this.mine.set(examId, next);
    this.notify();
    if (!isRealFirebaseConfigured || !db) return;
    try {
      await setDoc(doc(db, "exam_access", `${viewer.uid}__${examId}`), stripUndefined(next));
    } catch (err) {
      if (before) this.mine.set(examId, before);
      else this.mine.delete(examId);
      this.notify();
      logError("FIRESTORE_WRITE_FAILED", { operation, examId }, err);
      throw err;
    }
  }

  async setExamLocked(examId: string, locked: boolean): Promise<void> {
    await this.save(examId, { openClasses: locked ? [] : this.myClasses() }, "exam_access.lock");
  }

  async toggleExamLocked(examId: string): Promise<boolean> {
    const lock = !this.isExamLocked(examId);
    await this.setExamLocked(examId, lock);
    return lock;
  }

  /** Opens the paper to exactly these classes (only ones this teacher teaches). */
  async setVisibleClasses(examId: string, classKeys: string[]): Promise<void> {
    const allowed = new Set(this.myClasses());
    await this.save(examId, { openClasses: [...new Set(classKeys)].filter((k) => allowed.has(k)) }, "exam_access.classes");
  }

  async toggleExamClass(examId: string, classKey: string): Promise<string[]> {
    const current = this.getVisibleClasses(examId);
    const next = current.includes(classKey) ? current.filter((k) => k !== classKey) : [...current, classKey];
    await this.setVisibleClasses(examId, next);
    return this.getVisibleClasses(examId);
  }

  /** Allows these students by name (even while the paper is locked for their class). */
  async assignStudents(
    examId: string,
    students: AssignedStudent[],
    maxAttempts?: number | null,
    cohorts?: string[],
    dueDate?: string | null
  ): Promise<void> {
    const seen = new Set<string>();
    const clean: AssignedStudent[] = [];
    for (const s of students) {
      const id = String(s.id || "").trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      clean.push(stripUndefined({ id, grade: Number(s.grade) || 6, name: s.name?.trim(), section: s.section?.trim().toUpperCase(), classKey: s.classKey }));
    }
    await this.save(
      examId,
      {
        allowedStudentIds: clean.map((s) => s.id),
        allowedStudents: clean,
        ...(maxAttempts !== undefined ? { maxAttempts: normalizeMaxAttempts(maxAttempts) } : {}),
        ...(cohorts !== undefined ? { cohorts } : {}),
        ...(dueDate !== undefined ? { dueDate } : {}),
      },
      "exam_access.students"
    );
  }

  /** Adds students to those already allowed (assignStudents replaces the whole list). */
  async addStudents(
    examId: string,
    students: AssignedStudent[],
    maxAttempts?: number | null,
    cohorts?: string[],
    dueDate?: string | null
  ): Promise<void> {
    const mergedCohorts = cohorts && [...new Set([...this.getAssignedCohorts(examId), ...cohorts])];
    await this.assignStudents(examId, [...this.getAssignedStudentRecords(examId), ...students], maxAttempts, mergedCohorts, dueDate);
  }

  async setMaxAttempts(examId: string, maxAttempts: number | null): Promise<void> {
    await this.save(examId, { maxAttempts: normalizeMaxAttempts(maxAttempts) }, "exam_access.attempts");
  }

  /* ── Student side ───────────────────────────────────────── */

  /** Whether this student was allowed the paper by name. */
  isStudentAssigned(examId: string, student: StudentIdentity): boolean {
    if (!examId) return false;
    if (this.isStudentViewer()) return this.myGrants(examId).some((g) => g.allowedStudentIds.includes(student.id || getViewer()?.uid || ""));
    return Boolean(student.id) && this.own(examId).allowedStudentIds.includes(student.id as string);
  }

  /** Whether the signed-in student may see and sit the paper. Staff previews are always allowed. */
  isExamAccessibleToStudent(examId: string, student?: StudentIdentity): boolean {
    if (!examId) return false;
    if (!this.isStudentViewer()) return Boolean(getViewer());
    return this.myGrants(examId, student).length > 0;
  }

  /** Teachers who gave this paper to the signed-in student; stamped on sittings and results. */
  teachersFor(examId: string): string[] {
    if (!this.isStudentViewer()) return [];
    return [...new Set(this.myGrants(examId).map((g) => g.teacherId))];
  }
}

function toGrant(data: Record<string, unknown>): PaperGrant {
  const list = (v: unknown) => (Array.isArray(v) ? v.map(String).filter(Boolean) : []);
  return {
    teacherId: String(data.teacherId ?? ""),
    examId: String(data.examId ?? ""),
    openClasses: list(data.openClasses),
    allowedStudentIds: list(data.allowedStudentIds),
    allowedStudents: Array.isArray(data.allowedStudents) ? (data.allowedStudents as AssignedStudent[]) : [],
    maxAttempts: normalizeMaxAttempts(data.maxAttempts),
    dueDate: typeof data.dueDate === "string" ? data.dueDate : null,
    cohorts: list(data.cohorts),
    ...(typeof data.updatedAt === "string" ? { updatedAt: data.updatedAt } : {}),
  };
}

/** Firestore rejects undefined values. */
function stripUndefined<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

export const ExamLockService = new ExamLockServiceClass();
