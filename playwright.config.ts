import { loadEnvConfig } from "@next/env";
import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";

loadEnvConfig(process.cwd());

const baseURL = "http://127.0.0.1:3197";
const hookTest = "**/revalidation.spec.ts";
// Workers inherit a disposable signing key. Never reuse an actual webhook secret.
const testSecret = (process.env.PW_SANITY_SIGNING_KEY ??= randomUUID());

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  forbidOnly: !!process.env.CI,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", testIgnore: hookTest, use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      testIgnore: hookTest,
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        reducedMotion: "reduce",
      },
    },
    // This test changes the local dataset after both browser projects finish.
    { name: "publishing", testMatch: hookTest, dependencies: ["desktop", "mobile"] },
  ],
  webServer: {
    command:
      "node --import ./tests/fixtures/sanity.mjs ./node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3197",
    url: baseURL,
    env: { SANITY_REVALIDATE_SECRET: testSecret },
    reuseExistingServer: false,
  },
});
