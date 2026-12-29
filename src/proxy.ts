import { NextResponse, type NextRequest } from "next/server";
import { projects } from "./content/projects";
import { articleExists } from "./sanity/public-client";

// The streamed App Router shell commits the HTTP status before notFound() can run.
// Only a direct document request needs this small existence check.
export async function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  // Next.js hides its own headers here, so recognise a request made by a link in the page.
  if (request.headers.has("rsc") || request.headers.get("sec-fetch-dest") === "empty")
    return NextResponse.next();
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
  // Send the complete essay. Its canonical link keeps the address readers see.
  if (section === "writing")
    return NextResponse.rewrite(new URL(`/writing/${slug}/document`, request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/writing/:slug", "/work/:slug"] };
