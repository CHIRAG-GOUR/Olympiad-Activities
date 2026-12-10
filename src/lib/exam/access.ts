/**
 * Who may sit a paper, and how many times — as pure functions of the teachers' settings.
 *
 * Each teacher keeps her own setting per paper (an `exam_access` document): which of her
 * classes it is open to, which students she allowed by name, and how many sittings.
 * ExamLockService holds the live settings and calls these; tests call them directly.
 */

/** Highest finite attempt limit a teacher can choose; above this the paper is unlimited. */
export const MAX_ATTEMPT_CHOICES = 10;

/** A student allowed a paper by name, recorded with their class for display. */
export interface AssignedStudent {
  id: string;
  email?: string;
  name?: string;
  grade: number;
  section?: string;
  classKey?: string;
}

/** Who is asking for a paper. */
export interface StudentIdentity {
  id?: string;
  email?: string;
  name?: string;
  grade?: number | string;
  classKey?: string;
}

/** One teacher's setting for one paper. */
export interface PaperGrant {
  teacherId: string;
  examId: string;
  /** Classes it is open to, e.g. ["6A"]. Empty = locked for her classes. */
  openClasses: string[];
  /** Students allowed by name, even while it is locked for their class. */
  allowedStudentIds: string[];
  allowedStudents?: AssignedStudent[];
  /** Sittings allowed per student; null = unlimited. 1 = no retakes. */
  maxAttempts: number | null;
  dueDate?: string | null;
  cohorts?: string[];
  updatedAt?: string;
}

/** 1–10, or null for unlimited. Anything else is treated as unlimited. */
export function normalizeMaxAttempts(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return null;
  return Math.min(MAX_ATTEMPT_CHOICES, Math.floor(n));
}

/** Whether one teacher's setting lets this student sit the paper. */
export function grantsAccess(grant: PaperGrant, student: StudentIdentity): boolean {
  if (student.id && grant.allowedStudentIds.includes(student.id)) return true;
  return Boolean(student.classKey) && grant.openClasses.includes(student.classKey as string);
}

/** The settings that let this student sit this paper (one per teacher who gave it). */
export function grantsFor(grants: PaperGrant[], examId: string, student: StudentIdentity): PaperGrant[] {
  return grants.filter((g) => g.examId === examId && grantsAccess(g, student));
}

/**
 * Sittings allowed when several teachers gave the same paper: the most generous wins,
 * because each of them allowed it. No grant means no sitting at all (0).
 */
export function attemptLimitFrom(grants: PaperGrant[]): number | null {
  if (grants.length === 0) return 0;
  if (grants.some((g) => g.maxAttempts === null)) return null;
  return Math.max(...grants.map((g) => g.maxAttempts as number));
}

/** Sittings left, or null when unlimited. */
export function attemptsLeft(maxAttempts: number | null, used: number): number | null {
  return maxAttempts === null ? null : Math.max(0, maxAttempts - used);
}

/** Whether another sitting may be started. Staff previews are never limited. */
export function mayStartSitting(maxAttempts: number | null, used: number, isStaff = false): boolean {
  if (isStaff || maxAttempts === null) return true;
  return used < maxAttempts;
}
