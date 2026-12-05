const test = require("node:test");
const assert = require("node:assert");
const { toHttpsError, isTransient } = require("./errors");

test("retries only quick transient failures", () => {
  assert.equal(isTransient({ status: 503, message: "gateway overloaded" }), true);
  assert.equal(isTransient({ status: 500 }), true);
  assert.equal(isTransient(new Error("fetch failed")), true);
  assert.equal(isTransient({ status: 429 }), false);
  assert.equal(isTransient({ status: 403 }), false);
  assert.equal(isTransient({ name: "AbortError", message: "This operation was aborted" }), false);
  assert.equal(isTransient(undefined), false);
});

test("maps Sentinel and Gemini failures to clear callable errors", () => {
  assert.equal(toHttpsError({ status: 429, message: "daily token limit reached" }).code, "resource-exhausted");
  assert.match(toHttpsError({ status: 429, message: "daily limit of 50 AI calls per user reached (resets 00:00 UTC)" }).message, /reset at 5:30 AM IST/);
  assert.match(toHttpsError({ status: 429, message: "rate limit exceeded" }).message, /in a minute/);
  assert.equal(toHttpsError({ status: 403, message: "project is awaiting approval" }).code, "failed-precondition");
  assert.equal(toHttpsError({ status: 400, message: "bad request" }).code, "invalid-argument");
  assert.equal(toHttpsError({ name: "AbortError", message: "This operation was aborted" }).code, "deadline-exceeded");
  assert.equal(toHttpsError({ status: 503, message: "gateway overloaded" }).code, "unavailable");
  assert.equal(toHttpsError(new Error("fetch failed")).code, "unavailable");
  assert.equal(toHttpsError(undefined).code, "unavailable");
});
