import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

export default [
  { ignores: [".next/**", "out/**", "node_modules/**", "functions/**", "next-env.d.ts", "public/**", "olympiad-update/**", "scratch/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Existing code has ~80 `any`s; warn so new ones show up without blocking builds.
  { rules: { "@typescript-eslint/no-explicit-any": "warn" } },
  { files: ["scripts/**/*.js"], rules: { "@typescript-eslint/no-require-imports": "off" } },
];
