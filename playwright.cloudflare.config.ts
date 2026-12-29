import { loadEnvConfig } from "@next/env";
import { defineConfig } from "@playwright/test";

loadEnvConfig(process.cwd());

// Use Sanity's existing local origin. Never reuse a running Next.js server by mistake.
const baseURL = "http://localhost:3333";

export default defineConfig({
  testDir: "./tests",
  testMatch: [
    "**/cloudflare.worker.ts",
    "**/portfolio.spec.ts",
    "**/portrait.spec.ts",
    "**/studio.spec.ts",
  ],
  use: { baseURL },
  workers: 1,
  webServer: {
    command: "pnpm cf:preview",
    url: baseURL,
    reuseExistingServer: false,
  },
});
