const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normName, classKeyOf, makeLimiter } = require("./accounts");

test("names match however the student types them", () => {
  assert.equal(normName("  Aarav   SHARMA "), "aarav sharma");
  assert.equal(normName("Aarav-Sharma."), "aarav sharma");
  assert.equal(normName("Kumawat, Kaushalya"), "kumawat kaushalya");
});

test("classes have one spelling", () => {
  assert.equal(classKeyOf(6, "a"), "6A");
  assert.equal(classKeyOf("6", " b "), "6B");
  assert.equal(classKeyOf(6, ""), "6");
  assert.equal(classKeyOf(13, "A"), null);
  assert.equal(classKeyOf("x", "A"), null);
});

test("the limiter allows max calls per window, then refuses", () => {
  const allow = makeLimiter(2, 60_000);
  assert.equal(allow("ip"), true);
  assert.equal(allow("ip"), true);
  assert.equal(allow("ip"), false);
  assert.equal(allow("other"), true);
});
