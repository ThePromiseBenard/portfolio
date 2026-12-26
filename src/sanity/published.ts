import "server-only";

import { createClient } from "@sanity/client";
import { cache } from "react";
import { dataset, projectId } from "./project";
import { ARCHIVE_QUERY, ARTICLE_QUERY, EXISTS_QUERY, RECENT_QUERY } from "./queries";
import { validSlug } from "./slug";

const client =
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

const fresh = { cache: "no-store" } as const;

export async function getArchive() {
  return client ? client.fetch(ARCHIVE_QUERY, {}, fresh) : [];
}

export async function getRecentArticles() {
  return client ? client.fetch(RECENT_QUERY, {}, fresh) : [];
}

export async function articleExists(slug: string) {
  return client && validSlug(slug) ? client.fetch(EXISTS_QUERY, { slug }, fresh) : false;
}

// Metadata and the reader share the same published revision for this request.
export const getArticle = cache(async (slug: string) =>
  client && validSlug(slug) ? client.fetch(ARTICLE_QUERY, { slug }, fresh) : null,
);
