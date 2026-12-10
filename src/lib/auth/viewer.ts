import type { UserProfile, UserRole } from "./rbac";
import { invalidate } from "@/repositories/cache";

/**
 * Who is looking at the data right now, for the data layer.
 *
 * Every list query is shaped by this: a teacher asks only for her classes' students and the
 * results of papers she gave, a student only for her own. The security rules refuse anything
 * wider, so asking for "everything" and filtering on screen would simply fail.
 */
export interface Viewer {
  uid: string;
  /** The account's own role (not a Super Admin's preview role): it decides what data is readable. */
  role: UserRole;
  classes: string[];
  allClasses: boolean;
  classKey?: string;
}

let current: Viewer | null = null;
const listeners = new Set<() => void>();

export function setViewer(profile: UserProfile | null): void {
  const next: Viewer | null = profile
    ? {
        uid: profile.id,
        role: profile.role,
        classes: profile.classes ?? [],
        allClasses: Boolean(profile.allClasses),
        ...(profile.classKey ? { classKey: profile.classKey } : {}),
      }
    : null;
  if (JSON.stringify(next) === JSON.stringify(current)) return;
  current = next;
  // Never serve one account's cached reads to the next person on a shared computer.
  invalidate("");
  listeners.forEach((fn) => fn());
}

export function getViewer(): Viewer | null {
  return current;
}

export function onViewerChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Staff who see every class's data. */
export const seesAllClasses = (v: Viewer | null) => v?.role === "SUPER_ADMIN" || Boolean(v?.allClasses);
