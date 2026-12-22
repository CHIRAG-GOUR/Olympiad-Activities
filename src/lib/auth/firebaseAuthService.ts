import {
  signInWithEmailAndPassword,
  signInWithCustomToken,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import { app, auth, db } from "@/services/firebase/config";
import { UserProfile, UserRole, availableRolesFor, bootstrapRoleFor } from "./rbac";
import type { AuthService, SignInRequest, SignInOutcome, SignUpRequest, SignUpOutcome, StoredSession } from "./authService";
import { NotificationService } from "@/services/notifications/NotificationService";
import { logWarn } from "@/lib/logger";

/**
 * Firebase Authentication implementation of `AuthService`.
 *
 * Staff sign in with email and password. Students sign in with name + roll number + class through the
 * studentLogin Cloud Function, which matches them against the class roster and returns a sign-in token.
 * A local session cache gives instant loading on refresh; Firebase stays the authority.
 */

const ACTIVE_ROLE_KEY = "olympiad_active_role_v1";
const SESSION_CACHE_KEY = "olympiad_cached_session_v1";

const MESSAGES = {
  empty: "Enter your email and password to continue.",
  "unknown-email": "We don't recognise that email and password. Check both and try again.",
  "wrong-password": "We don't recognise that email and password. Check both and try again.",
  "too-many": "Too many attempts. Wait a few minutes, or reset your password.",
  "role-not-permitted": "This account can't open that part of the dashboard.",
  pending: "Your teacher account is waiting for approval. You'll get an email as soon as it's approved.",
  rejected: "Your teacher account request wasn't approved. Contact your school's Olympiad coordinator.",
  suspended: "This account is switched off. Contact your school's Olympiad coordinator.",
  network: "Can't reach the server. Check your internet connection and try again.",
} as const;

type FailCode = Extract<SignInOutcome, { ok: false }>["code"];

function mapAuthError(code: string): FailCode {
  if (code === "auth/too-many-requests") return "too-many";
  if (code === "auth/network-request-failed") return "network";
  // Firebase blurs "no such user" and "wrong password" to resist probing, and so do we.
  return "wrong-password";
}

const isRole = (v: unknown): v is UserRole => v === "SUPER_ADMIN" || v === "TEACHER" || v === "STUDENT";

const callable = <I, O>(name: string) => httpsCallable<I, O>(getFunctions(app ?? undefined, "asia-south1"), name);

/** The server's own message for a failed callable, or a fallback when the network failed. */
function callableMessage(err: unknown, fallback: string): string {
  const e = err as { code?: string; message?: string };
  if (e?.code === "functions/unavailable" || e?.code === "functions/internal" || !e?.message || e.message === "internal") return fallback;
  return e.message;
}

export class FirebaseAuthService implements AuthService {
  constructor() {
    if (auth && typeof window !== "undefined") {
      void setPersistence(auth, browserLocalPersistence).catch(() => {});
    }
  }

  getCachedSession(): StoredSession | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(SESSION_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredSession;
      if (parsed?.profile?.id && isRole(parsed?.profile?.role)) {
        const storedRole = this.readActiveRole();
        if (storedRole) parsed.activeRole = storedRole;
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  private writeCachedSession(session: StoredSession) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(session));
    } catch {
      // quota or private mode: the session still works, it just isn't cached
    }
  }

  private clearCachedSession() {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(SESSION_CACHE_KEY);
      localStorage.removeItem(ACTIVE_ROLE_KEY);
    } catch {
      // ignore
    }
  }

  private readActiveRole(): UserRole | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(ACTIVE_ROLE_KEY);
      return isRole(raw) ? raw : null;
    } catch {
      return null;
    }
  }

  private writeActiveRole(role: UserRole) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(ACTIVE_ROLE_KEY, role);
    } catch {
      // The operating role simply resets to the assigned one on the next load.
    }
  }

  /** The signed-in user's profile: token claim first, then the /users document, then the founding list. */
  private async profileFor(user: FirebaseUser): Promise<UserProfile> {
    let role: UserRole = "STUDENT";
    let claimed = false;
    let documented = false;
    let classKey: string | undefined;
    try {
      const token = await user.getIdTokenResult();
      if (isRole(token.claims.role)) {
        role = token.claims.role;
        claimed = true;
      }
      if (typeof token.claims.classKey === "string") classKey = token.claims.classKey;
    } catch {
      // Fall through to the user document.
    }

    let data: Partial<UserProfile> = {};
    if (db) {
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          data = snap.data() as Partial<UserProfile>;
          if (isRole(data.role) && !claimed) {
            role = data.role;
            documented = true;
          }
        }
      } catch {
        // A denied or offline read must not demote a teacher or admin on a network blip:
        // keep the role this device last verified for this same account.
        const cached = this.getCachedSession();
        if (!claimed && cached?.profile.id === user.uid) {
          role = cached.profile.role;
          documented = true;
          data = cached.profile;
        }
      }
    }

    if (!claimed && !documented) {
      const bootstrap = bootstrapRoleFor(user.email);
      if (bootstrap) role = bootstrap;
    }

    return {
      id: user.uid,
      email: user.email ?? data.email ?? "",
      name: data.name || user.displayName || (user.email ?? "").split("@")[0] || "Student",
      role,
      status: data.status ?? "active",
      schoolName: data.schoolName,
      grade: data.grade,
      ...(data.section ? { section: data.section } : {}),
      ...(data.rollNo ? { rollNo: String(data.rollNo) } : {}),
      ...(classKey || data.classKey ? { classKey: classKey || data.classKey } : {}),
      ...(data.classes ? { classes: data.classes } : {}),
      ...(data.allClasses ? { allClasses: true } : {}),
      createdAt: data.createdAt || user.metadata.creationTime || new Date().toISOString(),
    };
  }

  /** Records the sign-in. Founding administrators get their /users document on first sign-in. */
  private async touchUserDoc(profile: UserProfile) {
    if (!db) return;
    const ref = doc(db, "users", profile.id);
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, { lastLoginAt: new Date().toISOString() });
      } else if (profile.role === "SUPER_ADMIN") {
        await setDoc(ref, {
          id: profile.id,
          email: profile.email,
          name: profile.name,
          role: profile.role,
          status: "active",
          createdAt: profile.createdAt,
          lastLoginAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      logWarn("FIRESTORE_WRITE_FAILED", { operation: "users.touch" }, err);
    }
  }

  /** Signs out and explains, for accounts that exist but may not use the dashboard yet. */
  private async refuseInactive(profile: UserProfile): Promise<SignInOutcome | null> {
    const status = profile.status;
    if (status !== "pending" && status !== "rejected" && status !== "suspended") return null;
    if (auth) await firebaseSignOut(auth).catch(() => {});
    this.clearCachedSession();
    return { ok: false, code: status, message: MESSAGES[status] };
  }

  private startSession(profile: UserProfile, role: UserRole): StoredSession {
    this.writeActiveRole(role);
    const session: StoredSession = { profile, activeRole: role, issuedAt: new Date().toISOString() };
    this.writeCachedSession(session);
    return session;
  }

  async signIn({ email, password, role }: SignInRequest): Promise<SignInOutcome> {
    if (!email.trim() || !password) return { ok: false, code: "empty", message: MESSAGES.empty };
    if (!auth) return { ok: false, code: "unknown-email", message: "Sign-in is not configured for this site." };

    let user: FirebaseUser;
    try {
      await setPersistence(auth, browserLocalPersistence);
      user = (await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password)).user;
    } catch (err: unknown) {
      const code = mapAuthError((err as { code?: string })?.code || "");
      return { ok: false, code, message: MESSAGES[code] };
    }

    const profile = await this.profileFor(user);
    const refused = await this.refuseInactive(profile);
    if (refused) return refused;

    // Authorization, not preference: an account may only open a role it is entitled to.
    const opening = role ?? profile.role;
    if (!availableRolesFor(profile.email, profile.role).includes(opening)) {
      await firebaseSignOut(auth);
      this.clearCachedSession();
      return { ok: false, code: "role-not-permitted", message: MESSAGES["role-not-permitted"] };
    }

    await this.touchUserDoc(profile);
    this.startSession(profile, opening);
    return { ok: true, profile, activeRole: opening };
  }

  async signInStudent(name: string, rollNo: string, classKey: string): Promise<SignInOutcome> {
    if (!name.trim() || !rollNo.trim() || !classKey) return { ok: false, code: "empty", message: "Type your name and roll number, and choose your class and section." };
    if (!auth) return { ok: false, code: "unknown-email", message: "Sign-in is not configured for this site." };
    let token: string;
    try {
      token = (await callable<{ name: string; rollNo: string; classKey: string }, { token: string }>("studentLogin")({ name, rollNo, classKey })).data.token;
    } catch (err) {
      return { ok: false, code: "unknown-email", message: callableMessage(err, MESSAGES.network) };
    }
    try {
      await setPersistence(auth, browserLocalPersistence);
      const user = (await signInWithCustomToken(auth, token)).user;
      const profile = await this.profileFor(user);
      void this.touchUserDoc(profile); // last-login stamp only; don't make the student wait for it
      this.startSession(profile, "STUDENT");
      return { ok: true, profile, activeRole: "STUDENT" };
    } catch (err) {
      const code = mapAuthError((err as { code?: string })?.code || "");
      return { ok: false, code: code === "network" ? "network" : "unknown-email", message: code === "network" ? MESSAGES.network : "Sign-in failed. Please try again." };
    }
  }

  /** Teacher sign-up: creates a pending account and signs out until an administrator approves it. */
  async signUp(request: SignUpRequest): Promise<SignUpOutcome> {
    const email = request.email?.trim().toLowerCase();
    const name = request.name?.trim();
    if (!email || !request.password || !name) {
      return { ok: false, code: "empty", message: "Fill in your name, email and password." };
    }
    if (request.password.length < 8) {
      return { ok: false, code: "weak-password", message: "Use a password of at least 8 characters." };
    }
    if (!request.classes?.length) {
      return { ok: false, code: "empty", message: "Choose at least one class you teach." };
    }
    if (!auth || !db) return { ok: false, code: "error", message: "Sign-up is not configured for this site." };

    let user: FirebaseUser;
    try {
      user = (await createUserWithEmailAndPassword(auth, email, request.password)).user;
      await updateProfile(user, { displayName: name });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/email-already-in-use") return { ok: false, code: "email-already-in-use", message: "An account with this email already exists. Sign in, or reset your password." };
      if (code === "auth/invalid-email") return { ok: false, code: "invalid-email", message: "Enter a valid email address." };
      if (code === "auth/weak-password" || code === "auth/password-does-not-meet-requirements") return { ok: false, code: "weak-password", message: "Choose a stronger password: at least 8 characters with letters and numbers." };
      if (code === "auth/network-request-failed") return { ok: false, code: "error", message: MESSAGES.network };
      return { ok: false, code: "error", message: "Sign-up failed. Please try again." };
    }

    try {
      await setDoc(doc(db, "users", user.uid), {
        id: user.uid,
        email,
        name,
        role: "TEACHER",
        status: "pending",
        classes: request.classes,
        schoolName: request.schoolName?.trim() || "",
        ...(request.subject ? { subject: request.subject } : {}),
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      // Without the request record nobody could approve this account: remove it so the email can be reused.
      await user.delete().catch(() => {});
      logWarn("FIRESTORE_WRITE_FAILED", { operation: "users.signup" }, err);
      return { ok: false, code: "error", message: "Sign-up couldn't be saved. Please try again." };
    }

    await NotificationService.addNotification({
      type: "USER_REGISTERED",
      title: "Teacher waiting for approval",
      message: `${name} asked for a teacher account (${request.classes.join(", ")}).`,
      userName: name,
      userEmail: email,
      userRole: "TEACHER",
      schoolName: request.schoolName,
    }).catch(() => {});

    await firebaseSignOut(auth).catch(() => {});
    this.clearCachedSession();
    return { ok: true, pending: true, message: MESSAGES.pending };
  }

  async sendPasswordReset(email: string): Promise<{ ok: boolean; message: string }> {
    const clean = email.trim().toLowerCase();
    if (!clean) return { ok: false, message: "Enter your registered email address." };
    try {
      await callable<{ email: string }, { ok: boolean }>("requestPasswordReset")({ email: clean });
      return { ok: true, message: `If ${clean} has an account, a reset link is on its way. Check your inbox and spam folder.` };
    } catch (err) {
      return { ok: false, message: callableMessage(err, "Couldn't send the email right now. Please try again.") };
    }
  }

  async signOut(): Promise<void> {
    this.clearCachedSession();
    if (auth) await firebaseSignOut(auth).catch(() => {});
  }

  private async sessionFor(user: FirebaseUser): Promise<StoredSession | null> {
    const profile = await this.profileFor(user);
    if (await this.refuseInactive(profile)) return null;
    const stored = this.readActiveRole();
    const entitled = availableRolesFor(profile.email, profile.role);
    const activeRole = stored && entitled.includes(stored) ? stored : profile.role;
    return this.startSession(profile, activeRole);
  }

  async restore(): Promise<StoredSession | null> {
    if (!auth) return null;
    try {
      await auth.authStateReady();
    } catch {
      // fall through to currentUser
    }
    const user = auth.currentUser;
    // Firebase restores a signed-in user from its own storage even offline, so no user means signed out.
    if (!user) {
      this.clearCachedSession();
      return null;
    }
    return this.sessionFor(user);
  }

  async setActiveRole(role: UserRole): Promise<boolean> {
    const cached = this.getCachedSession();
    const profile = auth?.currentUser ? await this.profileFor(auth.currentUser) : cached?.profile;
    if (!profile || !availableRolesFor(profile.email, profile.role).includes(role)) return false;
    this.writeActiveRole(role);
    if (cached) this.writeCachedSession({ ...cached, activeRole: role });
    return true;
  }

  onAuthStateChanged(callback: (session: StoredSession | null) => void): () => void {
    if (!auth) return () => {};
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        this.clearCachedSession();
        callback(null);
        return;
      }
      try {
        callback(await this.sessionFor(user));
      } catch {
        // keep the current session on a transient failure
      }
    });
  }
}

export const firebaseAuthService = new FirebaseAuthService();
