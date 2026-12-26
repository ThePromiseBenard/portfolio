import { defineQuery } from "next-sanity";
import { getPublishedId, isDraftId } from "sanity";
import type { DESK_QUERY_RESULT } from "./sanity.types";
import { categoryName } from "./categories";

// Read both versions in one subscription. Article bodies stay in the editor.
export const DESK_QUERY = defineQuery(`*[_type == "article" && !(_id in path("versions.**"))]{
  _id, _updatedAt, title, category, "slug": slug.current
}`);

// TypeGen enforces required fields for publication. Drafts can still be incomplete.
type Row = DESK_QUERY_RESULT[number];
type Version = Pick<Row, "_id" | "_updatedAt"> & {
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
    return {
      id,
      title,
      category,
      updatedAt: article._updatedAt,
      hasDraft: isDraftId(article._id),
      isPublished: !!published,
      searchText: [title, published?.title, category, article.slug, published?.slug]
        .join(" ")
        .toLowerCase(),
    };
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
}
