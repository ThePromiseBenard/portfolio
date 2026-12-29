import { defineQuery } from "next-sanity";

const articles = `*[_type == "article" && defined(slug.current) && defined(publishedAt)]`;
const ordered = `${articles} | order(publishedAt desc, _id asc)`;
// The cover and heading count let the loading state match the essay before its body arrives.
const link = `_id, title, "slug": slug.current, category, publishedAt,
  "cover": cover{asset, crop},
  "headings": count(body[_type == "block" && style in ["h2", "h3"]])`;
const listing = `{${link}, summary}`;

export const ARCHIVE_QUERY = defineQuery(`${ordered}${listing}`);
export const RECENT_QUERY = defineQuery(`${ordered}[0...3]{${link}}`);

const bySlug = `${articles}[slug.current == $slug][0]`;
export const EXISTS_QUERY = defineQuery(`defined(${bySlug}._id)`);
export const ARTICLE_QUERY = defineQuery(`${bySlug}{
  _id, title, category, summary, publishedAt, _updatedAt, body, cover, tags,
  "related": (relatedArticles[]->)[_type == "article" && defined(slug.current) && defined(publishedAt)]${listing},
  "suggestions": ${articles}[slug.current != $slug]
    | order((category == ^.category) desc, publishedAt desc, _id asc)[0...2]${listing},
  "seoTitle": coalesce(seo.title, title),
  "description": coalesce(seo.description, summary),
  "sharingImage": coalesce(seo.image, cover)
}`);

// The preview already has the edited document. Only resolve public link targets.
export const RELATED_QUERY = defineQuery(`${articles}[_id in $ids]${listing}`);

export const STORIES_QUERY = defineQuery(`*[
  _type == "story" && defined(year) && defined(thread) && defined(title) && defined(text)
] | order(year asc, coalesce(month, 0) asc, _createdAt asc){
  _id, year, thread, title, text, image, caseStudy
}`);
