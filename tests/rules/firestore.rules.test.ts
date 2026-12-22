/**
 * Firestore rules, run against the emulator: npm run test:rules
 * Each test is one "who may see or change what" promise the product makes.
 */
import { test, before, after, beforeEach } from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, increment } from "firebase/firestore";

let env: RulesTestEnvironment;

const ADMIN = { uid: "admin1", claims: { email: "boss@school.org" } };
const T6A = { uid: "t6a", claims: { email: "t6a@school.org" } };
const T7B = { uid: "t7b", claims: { email: "t7b@school.org" } };
const PENDING = { uid: "tpend", claims: { email: "new@school.org" } };
const ALL = { uid: "tall", claims: { email: "coord@school.org" } };
const S6A = { uid: "s6a", claims: { role: "STUDENT", classKey: "6A" } };
const S7B = { uid: "s7b", claims: { role: "STUDENT", classKey: "7B" } };

const as = (who: { uid: string; claims: Record<string, unknown> }) => env.authenticatedContext(who.uid, who.claims).firestore();

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-olympiad",
    firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8080 },
  });
});
after(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const put = (p: string, d: object) => setDoc(doc(db, p), d);
    await put("users/admin1", { role: "SUPER_ADMIN", status: "active", email: "boss@school.org" });
    await put("users/t6a", { role: "TEACHER", status: "active", classes: ["6A"], email: "t6a@school.org" });
    await put("users/t7b", { role: "TEACHER", status: "active", classes: ["7B"], email: "t7b@school.org" });
    await put("users/tpend", { role: "TEACHER", status: "pending", classes: ["6A"], email: "new@school.org" });
    await put("users/tall", { role: "TEACHER", status: "active", allClasses: true, email: "coord@school.org" });
    await put("users/s6a", { role: "STUDENT", status: "active", classKey: "6A", name: "Aarav", nameKey: "aarav" });
    await put("users/s7b", { role: "STUDENT", status: "active", classKey: "7B", name: "Diya", nameKey: "diya" });
    await put("exam_access/t6a__p1", { teacherId: "t6a", examId: "p1", openClasses: ["6A"], allowedStudentIds: [] });
    await put("exam_access/t7b__p1", { teacherId: "t7b", examId: "p1", openClasses: [], allowedStudentIds: ["s6a"] });
    await put("attempts/a6", { ownerUid: "s6a", teacherIds: ["t6a"], examId: "p1" });
    await put("attempts/a7", { ownerUid: "s7b", teacherIds: ["t7b"], examId: "p1" });
  });
});

test("a teacher sees students of her classes only", async () => {
  await assertSucceeds(getDoc(doc(as(T6A), "users/s6a")));
  await assertFails(getDoc(doc(as(T6A), "users/s7b")));
  await assertSucceeds(getDocs(query(collection(as(T6A), "users"), where("role", "==", "STUDENT"), where("classKey", "in", ["6A"]))));
});

test("a teacher can't read another teacher's profile or paper settings", async () => {
  await assertFails(getDoc(doc(as(T6A), "users/t7b")));
  await assertFails(getDoc(doc(as(T6A), "exam_access/t7b__p1")));
  await assertSucceeds(getDoc(doc(as(T6A), "exam_access/t6a__p1")));
});

test("a teacher sees results only for papers she gave", async () => {
  await assertSucceeds(getDoc(doc(as(T6A), "attempts/a6")));
  await assertFails(getDoc(doc(as(T6A), "attempts/a7")));
  await assertSucceeds(getDocs(query(collection(as(T6A), "attempts"), where("teacherIds", "array-contains", "t6a"))));
});

test("a teacher can open a paper only for her own classes", async () => {
  const db = as(T6A);
  await assertSucceeds(setDoc(doc(db, "exam_access/t6a__p2"), { teacherId: "t6a", examId: "p2", openClasses: ["6A"], allowedStudentIds: [] }));
  await assertFails(setDoc(doc(db, "exam_access/t6a__p3"), { teacherId: "t6a", examId: "p3", openClasses: ["7B"], allowedStudentIds: [] }));
  await assertFails(setDoc(doc(db, "exam_access/t7b__p2"), { teacherId: "t7b", examId: "p2", openClasses: [], allowedStudentIds: [] }));
});

test("the all-classes coordinator can open a paper for any class", async () => {
  await assertSucceeds(setDoc(doc(as(ALL), "exam_access/tall__p1"), { teacherId: "tall", examId: "p1", openClasses: ["6A", "7B"], allowedStudentIds: [] }));
  await assertSucceeds(getDoc(doc(as(ALL), "users/s7b")));
});

test("a pending teacher has no access until approved", async () => {
  await assertFails(getDoc(doc(as(PENDING), "users/s6a")));
  await assertFails(setDoc(doc(as(PENDING), "exam_access/tpend__p1"), { teacherId: "tpend", examId: "p1", openClasses: ["6A"], allowedStudentIds: [] }));
  await assertSucceeds(getDoc(doc(as(PENDING), "users/tpend")));
});

test("sign-up can only ask to be a pending teacher, never approve or promote itself", async () => {
  const fresh = env.authenticatedContext("fresh", { email: "fresh@school.org" }).firestore();
  await assertFails(setDoc(doc(fresh, "users/fresh"), { role: "TEACHER", status: "active", email: "fresh@school.org" }));
  await assertFails(setDoc(doc(fresh, "users/fresh"), { role: "SUPER_ADMIN", status: "pending", email: "fresh@school.org" }));
  await assertFails(setDoc(doc(fresh, "users/fresh"), { role: "STUDENT", status: "active", email: "fresh@school.org" }));
  await assertSucceeds(setDoc(doc(fresh, "users/fresh"), { role: "TEACHER", status: "pending", email: "fresh@school.org", classes: ["6A"] }));
  await assertFails(updateDoc(doc(as(PENDING), "users/tpend"), { status: "active" }));
  await assertFails(updateDoc(doc(as(T6A), "users/t6a"), { classes: ["6A", "7B"] }));
});

test("only an administrator approves a teacher", async () => {
  await assertFails(updateDoc(doc(as(T6A), "users/tpend"), { status: "active" }));
  await assertSucceeds(updateDoc(doc(as(ADMIN), "users/tpend"), { status: "active" }));
});

test("a student sees only papers opened to her class or to her by name", async () => {
  const db = as(S6A);
  await assertSucceeds(getDocs(query(collection(db, "exam_access"), where("openClasses", "array-contains", "6A"))));
  await assertSucceeds(getDocs(query(collection(db, "exam_access"), where("allowedStudentIds", "array-contains", "s6a"))));
  await assertFails(getDocs(query(collection(as(S7B), "exam_access"), where("openClasses", "array-contains", "6A"))));
});

test("a student reads only her own records and can't change her roster entry", async () => {
  await assertSucceeds(getDoc(doc(as(S6A), "users/s6a")));
  await assertFails(getDoc(doc(as(S6A), "users/s7b")));
  await assertSucceeds(getDoc(doc(as(S6A), "attempts/a6")));
  await assertFails(getDoc(doc(as(S6A), "attempts/a7")));
  await assertFails(updateDoc(doc(as(S6A), "users/s6a"), { classKey: "7B" }));
  await assertSucceeds(updateDoc(doc(as(S6A), "users/s6a"), { lastLoginAt: "now" }));
});

test("a student can't pass herself off as staff", async () => {
  await assertFails(setDoc(doc(as(S6A), "exam_access/s6a__p1"), { teacherId: "s6a", examId: "p1", openClasses: ["6A"], allowedStudentIds: [] }));
  await assertFails(setDoc(doc(as(S6A), "questions/q1"), { text: "x" }));
});

test("a submission must belong to the person filing it", async () => {
  await assertSucceeds(setDoc(doc(as(S6A), "attempts/new1"), { ownerUid: "s6a", teacherIds: ["t6a"] }));
  await assertFails(setDoc(doc(as(S6A), "attempts/new2"), { ownerUid: "s7b", teacherIds: ["t6a"] }));
  await assertFails(updateDoc(doc(as(S6A), "attempts/a6"), { score: 100 }));
});

test("the public sees the class list and nothing else", async () => {
  const anon = env.unauthenticatedContext().firestore();
  await assertSucceeds(getDoc(doc(anon, "classes/6A")));
  await assertFails(getDoc(doc(anon, "users/s6a")));
  await assertFails(getDoc(doc(anon, "questions/q1")));
});

test("a teacher can create her own class for the sign-in list, and no other", async () => {
  await assertSucceeds(setDoc(doc(as(T6A), "classes/6A"), { grade: 6, section: "A" }));
  await assertFails(setDoc(doc(as(T6A), "classes/7B"), { grade: 7, section: "B" }));
  await assertFails(setDoc(doc(as(T6A), "classes/6A"), { grade: 6, section: "A", junk: true }));
  await assertFails(setDoc(doc(as(PENDING), "classes/6A"), { grade: 6, section: "A" }));
});

test("an administrator sees everything", async () => {
  const db = as(ADMIN);
  await assertSucceeds(getDoc(doc(db, "attempts/a7")));
  await assertSucceeds(getDoc(doc(db, "exam_access/t7b__p1")));
  await assertSucceeds(getDoc(doc(db, "users/tpend")));
});

test("only a super admin reads the usage sheet; a student only adds to her own day", async () => {
  const day = "2026-12-22";
  const id = `usage/s6a__${day}`;
  const mine = { uid: "s6a", day, classKey: "6A", opens: 1, activeSeconds: 0, firstSeenAt: "t1", lastSeenAt: "t1" };
  const s = as(S6A);
  await assertSucceeds(getDoc(doc(s, id)));
  await assertSucceeds(setDoc(doc(s, id), mine));
  await assertSucceeds(updateDoc(doc(s, id), { classKey: "6A", opens: increment(1), activeSeconds: increment(120), lastSeenAt: "t2" }));
  await assertFails(updateDoc(doc(s, id), { activeSeconds: increment(600) }));
  await assertFails(updateDoc(doc(s, id), { opens: 0 }));
  await assertFails(updateDoc(doc(s, id), { firstSeenAt: "t0" }));
  await assertFails(setDoc(doc(s, `usage/s7b__${day}`), { ...mine, uid: "s7b" }));
  await assertFails(setDoc(doc(s, "usage/s6a__2026-12-23"), { ...mine, day: "2026-12-23", classKey: "7B" }));
  await assertFails(getDoc(doc(as(S7B), id)));
  await assertFails(getDoc(doc(as(T6A), id)));
  await assertFails(getDocs(collection(as(T6A), "usage")));
  await assertFails(setDoc(doc(as(T6A), "usage/t6a__2026-12-22"), { ...mine, uid: "t6a" }));
  await assertSucceeds(getDocs(query(collection(as(ADMIN), "usage"), where("day", "==", day))));
});
