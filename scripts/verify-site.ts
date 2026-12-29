import { chromium } from "@playwright/test";
import { verifySite } from "./site-check";

async function main() {
  const [target, slug, ...extra] = process.argv.slice(2);
  if (!target || !URL.canParse(target) || extra.length) {
    throw new Error("Usage: pnpm verify:site <site-origin> [published-article-slug]");
  }
  const url = new URL(target);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    (url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("Use a bare HTTPS origin or a local HTTP server.");
  }

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const result = await verifySite(page, url.origin, slug);
    console.log(`Verified ${url.origin} — robots, sitemap, canonical URLs and RSS.`);
    console.log(
      `Published essays — ${result.count}. ${result.article ? "Checked " + result.article : "No article to check."}`,
    );
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Site verification failed.");
  process.exitCode = 1;
});
