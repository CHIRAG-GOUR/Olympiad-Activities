// Must stay the first line: routes every Gemini call through Gemini Sentinel (fails closed, never calls Google directly).
require("@skillizee/sentinel/register");

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { GoogleGenAI } = require("@google/genai");
const { withSentinelContext } = require("@skillizee/sentinel");
const { toHttpsError, isTransient } = require("./errors");

initializeApp();
const db = getFirestore("olympiad"); // the Olympiad's own database; (default) belongs to Minty Finance
// GEMINI_API_KEY is the placeholder "managed-by-sentinel": the real key lives only in Sentinel.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "managed-by-sentinel",
  httpOptions: { timeout: 45_000 }, // per attempt
});

// Who may use AI. Add "STUDENT" here when a student-facing AI feature ships.
const AI_ROLES = new Set(["SUPER_ADMIN", "TEACHER"]);
const MAX_PROMPT = 8000;
const MODEL = "gemini-2.5-flash";

// Role/status cache per instance, so repeat calls skip the Firestore read.
// shortcut: a role change or suspension takes up to 60 s to apply here; use custom claims + token revocation if that's too slow.
const ROLE_TTL_MS = 60_000;
const roleCache = new Map();

async function accessOf(auth) {
  const hit = roleCache.get(auth.uid);
  if (hit && hit.until > Date.now()) return hit;
  const snap = await db.doc(`users/${auth.uid}`).get();
  // Same order as the app: a custom claim wins, then the user document.
  const access = {
    role: auth.token.role || (snap.exists ? snap.get("role") : null),
    suspended: snap.exists && snap.get("status") === "suspended",
    until: Date.now() + ROLE_TTL_MS,
  };
  if (roleCache.size > 1000) roleCache.clear(); // keeps memory bounded
  roleCache.set(auth.uid, access);
  return access;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generate(uid, prompt) {
  const call = () => withSentinelContext({ userId: uid }, () => ai.models.generateContent({ model: MODEL, contents: prompt }));
  const started = Date.now();
  try {
    return await call();
  } catch (err) {
    // One retry for a quick transient failure (gateway overloaded, network blip). Never after a slow failure:
    // 10 s + 1 s + 45 s still ends inside the 60 s function limit and the app's 70 s callable timeout.
    if (!isTransient(err) || Date.now() - started > 10_000) throw err;
    console.warn("aiGenerate: transient failure, retrying once", { uid, status: err?.status, error: err?.message });
    await sleep(1_000);
    return call();
  }
}

/**
 * One server-side entry point for every AI feature in the Olympiad app.
 * Client: askAI(prompt) in src/lib/ai.ts.
 */
exports.aiGenerate = onCall(
  {
    // Next to the Olympiad database (Mumbai) and its users in India.
    region: "asia-south1",
    timeoutSeconds: 60,
    // The work is waiting on Gemini, so one instance serves many calls at once: up to 5 x 40 = 200 in flight.
    memory: "512MiB",
    cpu: 1,
    concurrency: 40,
    maxInstances: 5,
  },
  async (req) => {
    if (!req.auth) throw new HttpsError("unauthenticated", "Sign in to use AI features.");
    const uid = req.auth.uid;

    // Cheap input checks before any database read.
    const prompt = typeof req.data?.prompt === "string" ? req.data.prompt.trim() : "";
    if (!prompt || prompt.length > MAX_PROMPT) {
      throw new HttpsError("invalid-argument", `Prompt must be 1-${MAX_PROMPT} characters.`);
    }

    let access;
    try {
      access = await accessOf(req.auth);
    } catch (err) {
      console.error("aiGenerate: account lookup failed", { uid, error: err?.message });
      throw new HttpsError("unavailable", "Couldn't check your account right now. Please try again.");
    }
    if (access.suspended) throw new HttpsError("permission-denied", "This account is suspended.");
    if (!AI_ROLES.has(access.role)) throw new HttpsError("permission-denied", "Your account can't use AI features.");

    let res;
    try {
      res = await generate(uid, prompt);
    } catch (err) {
      // Never log the prompt: it can contain student data.
      console.error("aiGenerate: Gemini call failed", { uid, status: err?.status, error: err?.message });
      throw toHttpsError(err);
    }

    const text = res?.text;
    if (!text) {
      // Blocked by safety filters or cut off: say so instead of returning an empty answer.
      const reason = res?.promptFeedback?.blockReason || res?.candidates?.[0]?.finishReason || "EMPTY";
      console.warn("aiGenerate: no answer", { uid, reason });
      throw new HttpsError("failed-precondition", "The AI couldn't answer this request. Try rephrasing it.", { reason });
    }
    return { text };
  },
);

// Accounts: student roster sign-in, teacher approval emails, branded password resets.
Object.assign(exports, require("./accounts").accountsFunctions(db));
