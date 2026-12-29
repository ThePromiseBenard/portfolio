import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { projects } from "@/content/projects";
import { pages, siteUrl } from "@/lib/site";
import { getArchive } from "@/sanity/published";
import { validSlug } from "@/sanity/slug";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The published archive manages its own cache and webhook invalidation.
  await connection();
  const essays = await getArchive();
  return [
    ...Object.keys(pages),
    ...projects.map(({ slug }) => `/work/${slug}`),
    ...essays.filter(({ slug }) => validSlug(slug)).map(({ slug }) => `/writing/${slug}`),
  ].map((path) => ({ url: siteUrl(path) }));
}
