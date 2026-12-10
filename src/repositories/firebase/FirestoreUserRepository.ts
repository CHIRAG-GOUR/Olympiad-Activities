import { IUserRepository } from "../interfaces/IUserRepository";
import { UserProfile, UserRole } from "@/lib/auth/rbac";
import { db } from "@/services/firebase/config";
import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, query, where, type Query } from "firebase/firestore";
import { getViewer } from "@/lib/auth/viewer";
import { classKeyOf, normName } from "@/lib/classes";
import { LocalUserRepository } from "../local/LocalUserRepository";
import { cached, invalidate, CACHE_TTL } from "../cache";
import { logError, logWarn } from "@/lib/logger";

export class FirestoreUserRepository implements IUserRepository {
  private localFallback = new LocalUserRepository();

  async getUser(id: string): Promise<UserProfile | null> {
    if (!db) return this.localFallback.getUser(id);
    try {
      const snap = await getDoc(doc(db, "users", id));
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }
      return this.localFallback.getUser(id);
    } catch (e) {
      logWarn("FIRESTORE_QUERY_FAILED", { operation: "getUser", id }, e);
      return this.localFallback.getUser(id);
    }
  }

  /**
   * The directory, for staff. Failures are raised rather than answered from this browser's
   * local copy: an empty or stale list presented as "the students" is wrong data.
   */
  async listUsers(role?: UserRole): Promise<UserProfile[]> {
    if (!db) return this.localFallback.listUsers(role);
    const firestore = db;
    const v = getViewer();
    // A teacher lists only the students of her classes; a student lists nobody.
    if (v?.role === "STUDENT" || (v?.role === "TEACHER" && role && role !== "STUDENT")) return [];
    const base = collection(firestore, "users");
    let queries: Query[] = [base];
    if (v?.role === "TEACHER") {
      const students = query(base, where("role", "==", "STUDENT"));
      if (v.allClasses) queries = [students];
      else {
        // Firestore's "in" takes at most 30 values per query.
        queries = [];
        for (let i = 0; i < v.classes.length; i += 30) queries.push(query(students, where("classKey", "in", v.classes.slice(i, i + 30))));
      }
    }
    const users = await cached(`users:${v?.uid ?? "-"}`, CACHE_TTL.records, async () => {
      try {
        const snaps = await Promise.all(queries.map((q) => getDocs(q)));
        return snaps.flatMap((snap) => snap.docs.map((d) => ({ ...(d.data() as UserProfile), id: d.id })));
      } catch (e) {
        logError("FIRESTORE_QUERY_FAILED", { operation: "listUsers" }, e);
        throw e;
      }
    });
    return role ? users.filter((u) => u.role === role) : users;
  }

  async saveUser(user: UserProfile): Promise<void> {
    if (user.role === "STUDENT") {
      // The roster sign-in matches on these two fields; keep them in step with name and class.
      const classKey = classKeyOf(user.grade ?? "", user.section);
      user = { ...user, ...(classKey ? { classKey } : {}), nameKey: normName(user.name) } as UserProfile;
    }
    if (db) {
      try {
        await setDoc(doc(db, "users", user.id), stripUndefined(user));
      } catch (e) {
        logError("FIRESTORE_WRITE_FAILED", { operation: "saveUser", id: user.id }, e);
        throw e;
      }
    }
    await this.localFallback.saveUser(user);
    invalidate("users:");
  }

  async updateUser(id: string, patch: Partial<UserProfile>): Promise<void> {
    if (!db) return this.localFallback.updateUser(id, patch);
    try {
      await updateDoc(doc(db, "users", id), { ...stripUndefined(patch), updatedAt: new Date().toISOString() });
    } catch (e) {
      logError("FIRESTORE_WRITE_FAILED", { operation: "updateUser", id }, e);
      throw e;
    }
    invalidate("users:");
  }

  async deleteUser(id: string): Promise<void> {
    if (db) {
      try {
        await deleteDoc(doc(db, "users", id));
      } catch (e) {
        logError("FIRESTORE_WRITE_FAILED", { operation: "deleteUser", id: id }, e);
        throw e;
      }
    }
    await this.localFallback.deleteUser(id);
    invalidate("users:");
  }

  async countUsers(role?: UserRole): Promise<number> {
    const users = await this.listUsers(role);
    return users.length;
  }
}

/** Firestore rejects undefined values. */
function stripUndefined<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}
