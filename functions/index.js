// Must stay the first line: routes every Gemini call through Gemini Sentinel (fails closed, never calls Google directly).
require("@skillizee/sentinel/register");

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { GoogleGenAI } = require("@google/genai");
const { withSentinelContext } = require("@skillizee/sentinel");
const { toHttpsError } = require("./errors");

initializeApp();
const db = getFirestore("olympiad"); // the Olympiad's own database; (default) belongs to Minty Finance
// GEMINI_API_KEY is the placeholder "managed-by-sentinel": the real key lives only in Sentinel.
// 45 s timeout so a hung call fails cleanly before the function's 60 s limit.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "managed-by-sentinel",
  httpOptions: { timeout: 45_000 },
});

// Who may use AI. Add "STUDENT" here when a student-facing AI feature ships.
const AI_ROLES = new Set(["SUPER_ADMIN", "TEACHER"]);
const MAX_PROMPT = 8000;

async function roleOf(auth) {
  if (auth.token.role) return auth.token.role;
  const snap = await db.doc(`users/${auth.uid}`).get();
  return snap.exists ? snap.get("role") : null;
}

/**
 * One server-side entry point for every AI feature in the Olympiad app.
 * Client: askAI(prompt) in src/lib/ai.ts.
 */
exports.aiGenerate = onCall(
  { region: "us-central1", timeoutSeconds: 60, memory: "256MiB", maxInstances: 5 },
  async (req) => {
    if (!req.auth) throw new HttpsError("unauthenticated", "Sign in to use AI features.");
    const uid = req.auth.uid;

    let role;
    try {
      role = await roleOf(req.auth);
    } catch (err) {
      console.error("aiGenerate: role lookup failed", { uid, error: err?.message });
      throw new HttpsError("unavailable", "Couldn't check your account right now. Please try again.");
    }
    if (!AI_ROLES.has(role)) throw new HttpsError("permission-denied", "Your account can't use AI features.");

    const prompt = typeof req.data?.prompt === "string" ? req.data.prompt.trim() : "";
    if (!prompt || prompt.length > MAX_PROMPT) {
      throw new HttpsError("invalid-argument", `Prompt must be 1-${MAX_PROMPT} characters.`);
    }

    let res;
    try {
      res = await withSentinelContext({ userId: uid }, () =>
        ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt }),
      );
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
