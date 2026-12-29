import "server-only";

import { cacheLife, cacheTag, io } from "next/cache";
import { cache } from "react";
import { queryPublished } from "./public-client";
import { ARCHIVE_QUERY, ARTICLE_QUERY, RECENT_QUERY, STORIES_QUERY } from "./queries";
import { validSlug } from "./slug";
import { storiesTag, webhookSecret, writingTag } from "./writing-cache";

type Query = typeof ARCHIVE_QUERY | typeof ARTICLE_QUERY | typeof RECENT_QUERY;

async function read<Q extends Query>(query: Q, slug?: string) {
  // Sanity can read the clock before fetch suspends. io() also works inside cachedRead.
  await io();
  return queryPublished(query, slug);
}

async function cachedRead<Q extends Query>(query: Q, slug?: string) {
  "use cache";
  cacheTag(writingTag);
  cacheLife({ stale: 0, revalidate: 60, expire: 120 });
  return read(query, slug);
}

// A local Studio works immediately without exposing localhost to a webhook.
const fetchPublished = webhookSecret ? cachedRead : read;

export async function getArchive() {
  return (await fetchPublished(ARCHIVE_QUERY)) ?? [];
}

// About is prerendered with its stories, so nothing arrives late. It refreshes in the
// background, and the webhook replaces it straight after a publish.
export async function getStories() {
  "use cache";
  cacheTag(storiesTag);
  cacheLife({ stale: 300, revalidate: 60, expire: 86400 });
  return (await queryPublished(STORIES_QUERY)) ?? [];
}

export async function getRecentArticles() {
  return (await fetchPublished(RECENT_QUERY)) ?? [];
}

// Metadata and the reader share the same published revision for this request.
export const getArticle = cache(async (slug: string) =>
  validSlug(slug) ? fetchPublished(ARTICLE_QUERY, slug) : null,
);
