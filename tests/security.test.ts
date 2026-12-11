import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { bootstrapRoleFor } from "@/lib/auth/rbac";

const src = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

test("the login page offers no staff quick-login and shows no staff password", () => {
  const page = src("src/components/auth/LoginExperience.tsx");
  assert.doesNotMatch(page, /"SUPER_ADMIN"\)\}/, "a quick-login button signs in as Super Admin");
  assert.doesNotMatch(page, /Password:\s*\d{4,}/, "a staff password is printed on the page");
});

test("no built-in accounts: nothing is signed in or created automatically", () => {
  const auth = src("src/lib/auth/firebaseAuthService.ts");
  assert.doesNotMatch(auth, /PRESET_ACCOUNTS|demostudent|defaultPass|student123/i);
  // The only account creation is a teacher's own sign-up request, and it is created pending.
  assert.equal((auth.match(/createUserWithEmailAndPassword\(/g) ?? []).length, 1);
  assert.match(auth, /status: "pending"/);
  assert.doesNotMatch(src("src/components/auth/LoginExperience.tsx"), /demo|1-click|quick ?login/i);
});

test("an address without an account is not a founding administrator", () => {
  // tech@skillizee.io has no sign-in account; while listed, anyone could register it.
  assert.equal(bootstrapRoleFor("tech@skillizee.io"), null);
  assert.doesNotMatch(src("firestore.rules"), /'tech@skillizee\.io'/);
});
