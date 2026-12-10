"use client";

import { db } from "@/services/firebase/config";
import { doc, setDoc, getDocs, query, collection, where, limit } from "firebase/firestore";
import { invalidate } from "@/repositories/cache";
import { logError } from "@/lib/logger";
import { getViewer, seesAllClasses } from "@/lib/auth/viewer";
import { classKeyOf, normName } from "@/lib/classes";
import type { RosterEntry } from "@/lib/students/roster";

/**
 * Adds students to class rosters.
 *
 * A student is a /users document (role STUDENT) with a name and class; there is no password.
 * They sign in with name + class through the studentLogin function, whose token signs them in
 * to this same document id, so their sign-in account is created on first sign-in.
 */

export type ProvisionStatus = "created" | "skipped" | "failed";

export interface ProvisionResult {
  entry: RosterEntry;
  status: ProvisionStatus;
  uid?: string;
  message?: string;
}

export async function provisionStudents(
  entries: RosterEntry[],
  onProgress?: (done: number, result: ProvisionResult) => void
): Promise<ProvisionResult[]> {
  if (!db) throw new Error("Students can only be added while connected to the server.");
  const firestore = db;
  const viewer = getViewer();
  if (!viewer || viewer.role === "STUDENT") throw new Error("Only teachers and administrators can add students.");
  const allowed = seesAllClasses(viewer) ? null : new Set(viewer.classes);
  const results: ProvisionResult[] = [];
  const madeClasses = new Set<string>();

  for (const entry of entries) {
    let result: ProvisionResult;
    const classKey = classKeyOf(entry.grade, entry.section);
    const nameKey = normName(entry.name);
    try {
      if (!classKey) throw new Error("class must be 1–12");
      if (allowed && !allowed.has(classKey)) {
        result = { entry, status: "failed", message: `Class ${classKey} isn't one of your classes.` };
      } else {
        const same = await getDocs(
          query(collection(firestore, "users"), where("role", "==", "STUDENT"), where("classKey", "==", classKey), where("nameKey", "==", nameKey), limit(1))
        );
        if (!same.empty) {
          result = { entry, status: "skipped", uid: same.docs[0].id, message: "Already on this class list." };
        } else {
          // Administrators may add a class that doesn't exist yet; it then appears in every class picker.
          if (!allowed && !madeClasses.has(classKey)) {
            await setDoc(doc(firestore, "classes", classKey), { grade: entry.grade, section: entry.section || "" }, { merge: true });
            madeClasses.add(classKey);
          }
          const ref = doc(collection(firestore, "users"));
          await setDoc(ref, {
            id: ref.id,
            name: entry.name,
            nameKey,
            role: "STUDENT",
            grade: entry.grade,
            section: entry.section || "",
            classKey,
            status: "active",
            ...(entry.email ? { email: entry.email } : {}),
            ...(entry.schoolName ? { schoolName: entry.schoolName } : {}),
            addedBy: viewer.uid,
            createdAt: new Date().toISOString(),
          });
          result = { entry, status: "created", uid: ref.id };
        }
      }
    } catch (err) {
      logError("FIRESTORE_WRITE_FAILED", { operation: "provisionStudent", row: entry.row }, err);
      result = { entry, status: "failed", message: err instanceof Error ? err.message : "Couldn't add this student." };
    }
    results.push(result);
    onProgress?.(results.length, result);
  }

  invalidate("users:");
  return results;
}
