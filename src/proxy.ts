import { NextResponse, type NextRequest } from "next/server";
import { articleExists } from "./sanity/public-client";

// The streamed App Router shell commits the HTTP status before notFound() can run.
// Only a direct document request needs this small existence check.
export async function proxy(request: NextRequest) {
  if (request.headers.has("rsc")) return NextResponse.next();
  const slug = request.nextUrl.pathname.split("/")[2];
  if (!slug || slug === "-") return NextResponse.next();
  // A failed check is inconclusive. Let the reader retry or show its error UI.
  const exists = await articleExists(slug).catch(() => undefined);
  if (exists === false) {
    return NextResponse.rewrite(new URL("/writing/-", request.url), {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  return NextResponse.next();
}

export const config = { matcher: "/writing/:slug" };
