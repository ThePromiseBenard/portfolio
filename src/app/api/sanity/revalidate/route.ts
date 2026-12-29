import {
  decodeSignatureHeader,
  isValidSignature,
  SIGNATURE_HEADER_NAME,
} from "@sanity/webhook";
import { revalidateTag } from "next/cache";
import { dataset, projectId } from "@/sanity/project";
import { storiesTag, webhookSecret, writingTag } from "@/sanity/writing-cache";

const tolerance = 5 * 60 * 1000;
const tags = new Map<unknown, string>([
  ["article", writingTag],
  ["story", storiesTag],
]);

export async function POST(request: Request) {
  if (!projectId || !dataset || !webhookSecret) return new Response(null, { status: 503 });

  const signature = request.headers.get(SIGNATURE_HEADER_NAME);
  if (!signature) return new Response(null, { status: 401 });
  const raw = await request.text();
  if (!(await isValidSignature(raw, signature, webhookSecret))) {
    return new Response(null, { status: 401 });
  }
  if (Math.abs(Date.now() - decodeSignatureHeader(signature).timestamp) > tolerance) {
    return new Response(null, { status: 401 });
  }

  // Only the signed projection is trusted. Never accept paths or tags from the payload.
  let event: Record<string, unknown> | null;
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (event?.projectId !== projectId || event.dataset !== dataset) {
    return new Response(null, { status: 400 });
  }
  const tag = tags.get(event._type);
  if (
    !tag ||
    typeof event._id !== "string" ||
    !event._id ||
    event._id.startsWith("drafts.") ||
    event._id.startsWith("versions.")
  ) {
    return new Response(null, { status: 204 });
  }

  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true });
}
