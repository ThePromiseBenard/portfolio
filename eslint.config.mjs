import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".agents/**",
    ".next/**",
    ".cloudflare/**",
    ".vinext/**",
    "dist/**",
    "next-env.d.ts",
    "src/sanity/sanity.types.ts",
    "out/**",
    "build/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);
