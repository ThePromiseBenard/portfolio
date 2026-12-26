import { NextResponse, type NextRequest } from "next/server";
import { projects } from "./content/projects";
import { articleExists } from "./sanity/public-client";

// The streamed App Router shell commits the HTTP status before notFound() can run.
// Only a direct document request needs this small existence check.
export async function proxy(request: NextRequest) {
  if (request.headers.has("rsc")) return NextResponse.next();
  const [, section, slug] = request.nextUrl.pathname.split("/");
  // The internal 404 destination must pass through without another rewrite.
  if (!slug || slug === "-") return NextResponse.next();
  // A failed check is inconclusive. Let the reader retry or show its error UI.
  const exists =
    section === "work"
      ? projects.some((project) => project.slug === slug)
      : await articleExists(slug).catch(() => undefined);
  if (exists === false) {
    return NextResponse.rewrite(
      new URL(section === "work" ? "/work/-" : "/writing/-", request.url),
      {
        status: 404,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }
  return NextResponse.next();
}

export const config = { matcher: ["/writing/:slug", "/work/:slug"] };
