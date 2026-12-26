import "server-only";
import { createClient } from "@sanity/client";
import { dataset, projectId } from "./project";
import { EXISTS_QUERY } from "./queries";
import { validSlug } from "./slug";

export const publishedClient =
  projectId && dataset
    ? createClient({
        projectId,
        dataset,
        apiVersion: "2026-02-01",
        perspective: "published",
        useCdn: false,
        timeout: 6000,
        maxRetries: 1,
      })
    : null;

// Direct visits must see unpublishes even while a webhook is still in transit.
export async function articleExists(slug: string) {
  return publishedClient && validSlug(slug)
    ? publishedClient.fetch(EXISTS_QUERY, { slug }, { cache: "no-store" })
    : false;
}
