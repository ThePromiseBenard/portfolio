import { defineQuery } from "next-sanity";
import { getPublishedId, isDraftId } from "sanity";
import type { DESK_QUERY_RESULT } from "./sanity.types";
import { categoryName } from "./categories";
import { validSlug } from "./slug";

// Read both versions in one subscription. Article bodies stay in the editor.
export const DESK_QUERY = defineQuery(`*[_type == "article" && !(_id in path("versions.**"))]{
  _id, _updatedAt, title, category, tags, publishedAt, "slug": slug.current
}`);

// TypeGen enforces required fields for publication. Drafts can still be incomplete.
type Row = DESK_QUERY_RESULT[number];
type Version = Pick<Row, "_id" | "_updatedAt"> & {
  publishedAt?: string | null;
  tags?: Row["tags"];
} & {
  [Key in "title" | "category" | "slug"]: Row[Key] | null;
};
type Pair = { current: Version; published?: Version };

export function deskArticles(versions: Version[]) {
  const pairs = new Map<string, Pair>();
  for (const version of versions) {
    const id = getPublishedId(version._id);
    const pair = pairs.get(id) ?? { current: version };
    if (isDraftId(version._id)) pair.current = version;
    else pair.published = version;
    pairs.set(id, pair);
  }

  return Array.from(pairs, ([id, { current: article, published }]) => {
    const title = article.title?.trim() || published?.title?.trim() || "Untitled article";
    const category = categoryName(article.category);
    const hasDraft = isDraftId(article._id);
    const publishedAt =
      published?.publishedAt && Number.isFinite(Date.parse(published.publishedAt))
        ? published.publishedAt
        : undefined;
    const liveSlug =
      publishedAt && published?.slug && validSlug(published.slug) ? published.slug : undefined;
    return {
      id,
      title,
      category,
      categoryId: category ? article.category : "uncategorised",
      liveSlug,
      publishedAt,
      updatedAt: article._updatedAt,
      hasDraft,
      isPublished: !!published,
      status: hasDraft ? (published ? "Unpublished edits" : "Draft") : "Published",
      searchText: [
        title,
        published?.title,
        category,
        article.slug,
        published?.slug,
        ...(article.tags ?? []),
        ...(published?.tags ?? []),
      ]
        .join(" ")
        .toLowerCase(),
    };
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
}

export type DeskArticle = ReturnType<typeof deskArticles>[number];
export const deskFilters = {
  All: () => true,
  Drafts: (row: DeskArticle) => row.hasDraft,
  "Unpublished edits": (row: DeskArticle) => row.hasDraft && row.isPublished,
  Published: (row: DeskArticle) => row.isPublished,
};

export function searchArticles(
  rows: DeskArticle[],
  query: string,
  category: string,
  order: string,
) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  const result = rows.filter(
    (row) =>
      (!category || category === row.categoryId) &&
      terms.every((term) => row.searchText.includes(term)),
  );
  if (order === "title")
    result.sort((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }));
  if (order === "published")
    result.sort((a, b) => {
      if (!a.publishedAt || !b.publishedAt)
        return Number(!!b.publishedAt) - Number(!!a.publishedAt);
      return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    });
  return result;
}
