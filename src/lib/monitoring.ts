import type { Instrumentation } from "next";

type FailureSource = Parameters<Instrumentation.onRequestError>[2]["routeType"] | "sanity";

// Keep the event vocabulary finite. Never log a slug, URL parameters or a thrown value.
function publicRoute(path: string) {
  const pathname = path.split("?", 1)[0];
  if (!pathname) return;
  if (/^\/writing\/[^/]+$/.test(pathname)) return "/writing/[slug]";
  if (/^\/work\/[^/]+$/.test(pathname)) return "/work/[slug]";
  if (pathname.startsWith("/share/")) return "/share/[...segments]";
  if (
    [
      "/",
      "/about",
      "/work",
      "/cv",
      "/writing",
      "/rss.xml",
      "/sitemap.xml",
      "/robots.txt",
      "/api/sanity/revalidate",
    ].includes(pathname)
  ) {
    return pathname;
  }
}

export function reportFailure(path: string, source: FailureSource, error: unknown) {
  if (process.env.PORTFOLIO_ERROR_LOGS !== "1") return;
  const route = publicRoute(path);
  if (!route) return;

  const kind =
    error instanceof TypeError
      ? "TypeError"
      : error instanceof SyntaxError
        ? "SyntaxError"
        : "Error";
  console.error(JSON.stringify({ event: "portfolio.error", route, source, kind }));
}
