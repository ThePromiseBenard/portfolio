import "server-only";
import { createClient } from "@sanity/client";
import { dataset, projectId } from "./project";
import { EXISTS_QUERY } from "./queries";
import { validSlug } from "./slug";

const publishedClient =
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

const networkFailures = new Set([
  "ENOTFOUND",
  "EAI_AGAIN",
  "ECONNRESET",
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
]);

// Prefer the direct API so a publish or unpublish is visible immediately.
export async function queryPublished<Q extends string>(query: Q, slug?: string) {
  if (!publishedClient) return null;
  const params = slug ? { slug } : {};
  try {
    return await publishedClient.fetch(query, params, { cache: "no-store" });
  } catch (error) {
    // Node's fetch wraps DNS and connection failures in a TypeError.
    const cause = error instanceof Error ? (error.cause ?? error) : error;
    if (cause instanceof Error && "code" in cause && networkFailures.has(String(cause.code))) {
      return publishedClient.fetch(query, params, {
        cache: "no-store",
        useCdn: true,
        cacheMode: "noStale",
      });
    }
    throw error;
  }
}

export async function articleExists(slug: string) {
  return validSlug(slug) && (await queryPublished(EXISTS_QUERY, slug)) === true;
}
