/**
 * Accounts: roster sign-in for students, approval of new teachers, branded password resets.
 * All mail goes through the Trigger Email extension, which watches `mail` in the olympiad database.
 */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { getAuth } = require("firebase-admin/auth");
const { FieldValue } = require("firebase-admin/firestore");
const { layout, button, details, steps, note, toText, esc } = require("./emailLayout");

const REGION = "asia-south1";
const APP_URL = (process.env.APP_URL || "https://the-olympiad-dashboard.web.app").replace(/\/$/, "");
const APP_HOST = APP_URL.replace(/^https?:\/\//, "");
// Who approves new teachers. Kept in functions/.env (git-ignored), comma separated.
const approverEmails = () =>
  String(process.env.APPROVER_EMAILS || "pa1@skillizee.io")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

// Grade 1–12 plus a section; sections go up to 4 letters ("6AURA", "12NEXA").
const CLASS_KEY = /^\d{1,2}[A-Z0-9]{0,8}$/;

/** "  aarav   SHARMA " → "aarav sharma". Roster names and typed names are compared in this form. */
function normName(s) {
  return String(s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N} ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** " 07 " → "7", "a-12" → "A-12". Must match rollKey in src/lib/classes.ts. */
function rollKey(s) {
  const r = String(s ?? "").trim().toUpperCase().replace(/\s+/g, "");
  return /^\d+$/.test(r) ? r.replace(/^0+(?=\d)/, "") : r;
}

/** "6AURA" → "Class 6 Aura", "6A" → "Class 6 A". */
const classLabel = (key) => key.replace(/^(\d{1,2})(\w?)(\w*)$/, (_, g, a, rest) => `Class ${g}${a ? ` ${a}${rest.toLowerCase()}` : ""}`);

/** Grade 6, section "a" → "6A". The one spelling of a class used everywhere. */
function classKeyOf(grade, section) {
  const g = Number(grade);
  if (!Number.isInteger(g) || g < 1 || g > 12) return null;
  const s = String(section ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  return `${g}${s}`;
}

/**
 * Fixed-window limiter per key, per instance.
 * shortcut: counts reset when an instance recycles and aren't shared between instances; move to Firestore counters if abuse appears.
 */
function makeLimiter(max, windowMs) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const h = hits.get(key);
    if (!h || h.reset < now) {
      if (hits.size > 5000) hits.clear();
      hits.set(key, { n: 1, reset: now + windowMs });
      return true;
    }
    h.n += 1;
    return h.n <= max;
  };
}

const loginLimit = makeLimiter(20, 60_000);
const resetLimit = makeLimiter(5, 15 * 60_000);
const ipOf = (req) => String(req.rawRequest?.headers?.["x-forwarded-for"] || req.rawRequest?.ip || "unknown").split(",")[0].trim();

function accountsFunctions(db) {
  async function queueMail(to, subject, html) {
    await db.collection("mail").add({ to, message: { subject, html, text: toText(html) }, createdAt: FieldValue.serverTimestamp() });
  }

  /** Student types name + roll number + class; if the class roster has that student, they get a sign-in token. No password. */
  const studentLogin = onCall({ region: REGION, maxInstances: 10, concurrency: 80 }, async (req) => {
    if (!loginLimit(ipOf(req))) throw new HttpsError("resource-exhausted", "Too many tries. Wait a minute and try again.");
    const name = normName(req.data?.name);
    const rollNo = rollKey(req.data?.rollNo);
    const classKey = typeof req.data?.classKey === "string" ? req.data.classKey.trim().toUpperCase() : "";
    if (name.length < 2 || name.length > 80) throw new HttpsError("invalid-argument", "Type your full name as your teacher wrote it.");
    if (!CLASS_KEY.test(classKey)) throw new HttpsError("invalid-argument", "Choose your class.");
    if (!rollNo || rollNo.length > 20) throw new HttpsError("invalid-argument", "Type your roll number.");

    let snap;
    try {
      snap = await db.collection("users").where("role", "==", "STUDENT").where("classKey", "==", classKey).where("rollNo", "==", rollNo).limit(3).get();
    } catch (err) {
      console.error("studentLogin: roster lookup failed", { classKey, error: err?.message });
      throw new HttpsError("unavailable", "Couldn't reach the class list. Please try again.");
    }
    // Same answer for a wrong roll number and a wrong name, so the form can't be used to look up who is on a roll.
    const live = snap.docs.filter((d) => !["suspended", "removed"].includes(d.get("status")) && d.get("nameKey") === name);
    if (live.length === 0) throw new HttpsError("not-found", `We couldn't find that name and roll number in ${classLabel(classKey)}. Check both, or ask your teacher.`);
    if (live.length > 1) throw new HttpsError("failed-precondition", `Two students in ${classLabel(classKey)} share this roll number. Ask your teacher to fix the class list.`);

    const uid = live[0].id;
    try {
      const token = await getAuth().createCustomToken(uid, { role: "STUDENT", classKey });
      return { token };
    } catch (err) {
      console.error("studentLogin: token failed", { uid, error: err?.message });
      throw new HttpsError("internal", "Sign-in is unavailable right now. Please tell your teacher.");
    }
  });

  /** Branded reset email. Always answers the same way, so it never reveals which addresses have accounts. */
  const requestPasswordReset = onCall({ region: REGION, maxInstances: 5 }, async (req) => {
    const email = typeof req.data?.email === "string" ? req.data.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpsError("invalid-argument", "Enter a valid email address.");
    if (!resetLimit(ipOf(req)) || !resetLimit(email)) throw new HttpsError("resource-exhausted", "Too many requests. Try again in 15 minutes.");
    const done = { ok: true };
    let link;
    try {
      link = await getAuth().generatePasswordResetLink(email);
    } catch (err) {
      if (err?.code === "auth/user-not-found" || err?.code === "auth/email-not-found") return done;
      console.error("requestPasswordReset: link failed", { error: err?.code || err?.message });
      throw new HttpsError("unavailable", "Couldn't send the email right now. Please try again.");
    }
    const oobCode = new URL(link).searchParams.get("oobCode");
    const url = `${APP_URL}/reset-password?oobCode=${encodeURIComponent(oobCode)}`;
    await queueMail(
      email,
      "Reset your Olympiad Dashboard password",
      layout({
        title: "Reset your password",
        tag: "Password reset",
        tone: "blue",
        preheader: "Use this link within 1 hour to choose a new password.",
        reason: `You're getting this because someone asked to reset the password for ${email}.`,
        body: `<p style="margin:0 0 4px 0">We got a request to reset the password for <strong>${esc(email)}</strong>. Press the button to choose a new one.</p>${button(url, "Choose a new password")}${note("<strong>Didn't ask for this?</strong> Ignore this email. Your password stays the same, and the link stops working after 1 hour or once it's used.", "amber")}`,
      }),
    );
    return done;
  });

  /** A new teacher signed up: tell the approvers. */
  const onTeacherSignup = onDocumentCreated({ document: "users/{uid}", database: "olympiad", region: REGION }, async (event) => {
    const u = event.data?.data();
    if (!u || u.role !== "TEACHER" || u.status !== "pending") return;
    const classes = u.allClasses ? "All classes" : (u.classes || []).join(", ") || "None chosen";
    await queueMail(
      approverEmails(),
      `New teacher waiting for approval: ${u.name || u.email}`,
      layout({
        title: "A teacher is waiting for approval",
        tag: "Action needed",
        tone: "amber",
        preheader: `${u.name || u.email} asked for teacher access (${classes}).`,
        reason: "You're getting this because you approve new teacher accounts.",
        body: `<p style="margin:0"><strong>${esc(u.name || u.email)}</strong> created a teacher account. They can't sign in until one of you approves it.</p>
${details([["Name", u.name || "—"], ["Email", u.email || "—"], ["School", u.schoolName || "—"], ["Classes", classes]])}
${button(`${APP_URL}/admin/teachers?tab=approvals`, "Review and approve")}
${note("Only approve people you know. An approved teacher sees the students and results of the classes above. You can change their classes or suspend them later.")}`,
      }),
    );
  });

  /** Approved or declined: tell the teacher. */
  const onTeacherDecision = onDocumentUpdated({ document: "users/{uid}", database: "olympiad", region: REGION }, async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!before || !after || after.role !== "TEACHER" || before.status !== "pending" || before.status === after.status) return;
    if (after.status === "active") {
      await queueMail(
        after.email,
        "Your Olympiad Dashboard account is approved",
        layout({
          title: `Welcome, ${esc(after.name || "teacher")}`,
          tag: "Account approved",
          tone: "green",
          preheader: "Your teacher account is ready. Sign in with the email and password you chose.",
          reason: `You're getting this because a teacher account was requested for ${after.email}.`,
          body: `<p style="margin:0">Your teacher account is approved. Sign in with the email and password you chose when you signed up.</p>
${details([["Email", after.email || "—"], ["Classes", after.allClasses ? "All classes" : (after.classes || []).join(", ") || "None yet: ask your coordinator"]])}
${button(`${APP_URL}/login`, "Sign in to the dashboard")}
<p style="margin:18px 0 0 0;font-weight:700;color:#182338">Getting started</p>
${steps([
  "<strong>Add your students.</strong> Upload your class list as Excel or CSV with Name, Class and Section columns.",
  "<strong>Open a paper for your class.</strong> Choose who can sit it and how many attempts they get.",
  `<strong>Tell students how to sign in.</strong> They go to ${esc(APP_HOST)}, type their name and pick their class. No password needed.`,
])}`,
        }),
      );
    } else if (after.status === "rejected") {
      await queueMail(
        after.email,
        "About your Olympiad Dashboard account",
        layout({
          title: "Your request wasn't approved",
          tag: "Account request",
          tone: "slate",
          preheader: "Your teacher account request wasn't approved.",
          reason: `You're getting this because a teacher account was requested for ${after.email}.`,
          body: `<p style="margin:0">Your request for a teacher account on the Olympiad Dashboard wasn't approved, so this email address can't sign in.</p>
${note("<strong>Think this is a mistake?</strong> Contact your school's Olympiad coordinator and ask them to review your request again.")}`,
        }),
      );
    }
  });

  return { studentLogin, requestPasswordReset, onTeacherSignup, onTeacherDecision };
}

module.exports = { accountsFunctions, normName, rollKey, classKeyOf, classLabel, makeLimiter, CLASS_KEY };
