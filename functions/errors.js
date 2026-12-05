const { HttpsError } = require("firebase-functions/v2/https");

/**
 * Turns a Gemini / Sentinel failure into an error the app can show to a teacher.
 * Sentinel's gateway answers in Google's error format, so @google/genai surfaces it as ApiError with .status.
 */
function toHttpsError(err) {
  const status = Number(err?.status) || 0;
  const msg = String(err?.message || "");
  if (status === 429) {
    // Sentinel's per-user daily cap resets at 00:00 UTC, not in a minute.
    if (/per user/i.test(msg)) {
      return new HttpsError("resource-exhausted", "You've used all your AI requests for today. They reset at 5:30 AM IST.");
    }
    return new HttpsError("resource-exhausted", "The AI usage limit was reached. Please try again in a minute.");
  }
  if (status === 403 || status === 401) {
    // Project awaiting approval, paused, blocked, or model not allowed in Sentinel.
    return new HttpsError("failed-precondition", "AI is switched off for this app right now. Please contact the administrator.");
  }
  if (status === 400) {
    return new HttpsError("invalid-argument", "The AI couldn't process this request. Try shortening or rephrasing it.");
  }
  if (/timed? ?out|abort/i.test(msg) || err?.name === "AbortError") {
    return new HttpsError("deadline-exceeded", "The AI took too long to answer. Please try again.");
  }
  return new HttpsError("unavailable", "The AI service is unavailable right now. Please try again shortly.");
}

/** Worth one retry: gateway/Google 5xx or a network failure. Never 4xx (limits, blocks, bad input) or timeouts. */
function isTransient(err) {
  const status = Number(err?.status) || 0;
  if (status >= 500) return true;
  if (status) return false;
  return /fetch failed|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|socket hang up/i.test(String(err?.message || ""));
}

module.exports = { toHttpsError, isTransient };
