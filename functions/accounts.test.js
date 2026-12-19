const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normName, rollKey, classKeyOf, classLabel, makeLimiter, CLASS_KEY } = require("./accounts");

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

const { layout, button, details, toText } = require("./emailLayout");

test("emails escape user input and come with a readable plain-text twin", () => {
  const html = layout({
    title: "Hi",
    tag: "Account approved",
    preheader: "<b>preview</b>",
    reason: "Because <you> asked",
    body: `<p>Hello</p>${details([["Name", "<script>x</script>"]])}${button("https://ex.com/a?b=1&c=2", "Go")}`,
  });
  assert.ok(!html.includes("<script>x"), "user input is escaped");
  assert.ok(!html.includes("<b>preview"), "preheader is escaped");
  const text = toText(html);
  assert.match(text, /Go: https:\/\/ex\.com\/a\?b=1&c=2/);
  assert.match(text, /Name <script>x<\/script>/);
  assert.match(text, /Because <you> asked/);
  assert.ok(!text.includes("<td") && !text.includes("&amp;"), "no markup left");
  assert.ok(!text.includes("preview"), "hidden preheader isn't repeated in the text");
});

test("sign-in accepts every school section, including the 4-letter ones", () => {
  for (const k of ["6A", "6", "1AURA", "9NEO", "10ZEN", "12NEXA"]) assert.ok(CLASS_KEY.test(k), k);
  for (const k of ["", "AURA", "6 A", "6a", "6TOOLONGSECTION"]) assert.ok(!CLASS_KEY.test(k), k);
});

test("roll numbers match however they are typed (same as the app's rollKey)", () => {
  assert.equal(rollKey(" 007 "), "7");
  assert.equal(rollKey("0"), "0");
  assert.equal(rollKey("a 12"), "A12");
  assert.equal(rollKey(undefined), "");
});

test("messages name the class the way students see it", () => {
  assert.equal(classLabel("6AURA"), "Class 6 Aura");
  assert.equal(classLabel("12NEXA"), "Class 12 Nexa");
  assert.equal(classLabel("6A"), "Class 6 A");
  assert.equal(classLabel("9"), "Class 9");
});
