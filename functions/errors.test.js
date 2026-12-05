const test = require("node:test");
const assert = require("node:assert");
const { toHttpsError } = require("./errors");

test("maps Sentinel and Gemini failures to clear callable errors", () => {
  assert.equal(toHttpsError({ status: 429, message: "daily token limit reached" }).code, "resource-exhausted");
  assert.equal(toHttpsError({ status: 403, message: "project is awaiting approval" }).code, "failed-precondition");
  assert.equal(toHttpsError({ status: 400, message: "bad request" }).code, "invalid-argument");
  assert.equal(toHttpsError({ name: "AbortError", message: "This operation was aborted" }).code, "deadline-exceeded");
  assert.equal(toHttpsError({ status: 503, message: "gateway overloaded" }).code, "unavailable");
  assert.equal(toHttpsError(new Error("fetch failed")).code, "unavailable");
  assert.equal(toHttpsError(undefined).code, "unavailable");
});
