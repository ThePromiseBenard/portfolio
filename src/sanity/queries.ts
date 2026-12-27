import { defineQuery } from "next-sanity";

const articles = `*[_type == "article" && defined(slug.current) && defined(publishedAt)]`;
const ordered = `${articles} | order(publishedAt desc, _id asc)`;
const summary = `{_id, title, "slug": slug.current, category, publishedAt, summary}`;

export const ARCHIVE_QUERY = defineQuery(`${ordered}${summary}`);
export const RECENT_QUERY = defineQuery(
  `${ordered}[0...3]{_id, title, "slug": slug.current, category}`,
);

const bySlug = `${articles}[slug.current == $slug][0]`;
export const EXISTS_QUERY = defineQuery(`defined(${bySlug}._id)`);
export const ARTICLE_QUERY = defineQuery(`${bySlug}{
  _id, title, category, summary, publishedAt, _updatedAt, body, cover, tags, relatedProjects,
  "related": (relatedArticles[]->)[_type == "article" && defined(slug.current) && defined(publishedAt)]{
    _id, title, "slug": slug.current, category
  },
  "suggestions": ${articles}[slug.current != $slug]
    | order((category == ^.category) desc, publishedAt desc, _id asc)[0...2]{
      _id, title, "slug": slug.current, category
    },
  "seoTitle": coalesce(seo.title, title),
  "description": coalesce(seo.description, summary),
  "sharingImage": coalesce(seo.image, cover)
}`);

// The preview already has the edited document. Only resolve public link targets.
export const RELATED_QUERY = defineQuery(`${articles}[_id in $ids]{
  _id, title, "slug": slug.current, category
}`);
