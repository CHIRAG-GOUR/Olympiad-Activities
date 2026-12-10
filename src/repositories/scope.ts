import { where, orderBy, limit, type QueryConstraint } from "firebase/firestore";
import { auth } from "@/services/firebase/config";
import { getViewer } from "@/lib/auth/viewer";
import { ExamLockService } from "@/services/exam/ExamLockService";

const COHORT_LIMIT = 1000;

/**
 * The submitted records (attempts, reports, sittings) this viewer may list, newest first:
 * a student her own, a teacher those of papers she gave, an administrator everything.
 * Each shape matches a read the security rules allow, so none is refused.
 */
export function recordScope(ownerFilter: string | undefined, timeField: "submittedAt" | "lastSavedAt", max = COHORT_LIMIT) {
  const v = getViewer();
  const owner = ownerFilter ?? (v?.role === "STUDENT" ? v.uid : undefined);
  if (owner) {
    return { key: `own:${owner}`, owner, constraints: [where("ownerUid", "==", owner), orderBy(timeField, "desc")] as QueryConstraint[] };
  }
  if (v?.role === "TEACHER") {
    return {
      key: `teacher:${v.uid}`,
      owner: undefined,
      constraints: [where("teacherIds", "array-contains", v.uid), orderBy(timeField, "desc"), limit(max)] as QueryConstraint[],
    };
  }
  return { key: "all", owner: undefined, constraints: [orderBy(timeField, "desc"), limit(max)] as QueryConstraint[] };
}

/** Stamps who filed a record and which teachers gave the paper: the two fields the rules check. */
export function stampRecord<T extends { examId?: string }>(record: T): T & { ownerUid?: string; teacherIds?: string[] } {
  const uid = auth?.currentUser?.uid;
  if (!uid) return record;
  return { ...record, ownerUid: uid, teacherIds: record.examId ? ExamLockService.teachersFor(record.examId) : [] };
}
