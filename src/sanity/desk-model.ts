import { defineQuery } from "next-sanity";
import { getPublishedId, isDraftId } from "sanity";
import type { DESK_QUERY_RESULT } from "./sanity.types";
import { categoryName } from "./categories";
import { validSlug } from "./slug";

// Read both versions in one subscription. Article bodies stay in the editor.
export const DESK_QUERY = defineQuery(`*[_type == "article" && !(_id in path("versions.**"))]{
  _id, _updatedAt, title, category, tags, publishedAt, "slug": slug.current,
  "hasSummary": defined(summary), "hasBody": count(body) > 0
}`);

// TypeGen enforces required fields for publication. Drafts can still be incomplete.
type Row = DESK_QUERY_RESULT[number];
type Version = Pick<Row, "_id" | "_updatedAt"> & {
  publishedAt?: string | null;
  tags?: Row["tags"];
} & {
  [Key in "title" | "category" | "slug"]: Row[Key] | null;
} & { hasSummary?: boolean; hasBody?: boolean | null };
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
    const missing = [
      !article.title?.trim() && "title",
      !article.hasBody && "body",
      !article.hasSummary && "summary",
      !category && "category",
      !article.slug && "URL",
      !article.publishedAt && "date",
    ].filter((field) => typeof field === "string");
    return {
      id,
      title,
      missing,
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

const list = new Intl.ListFormat("en-GB");

// The editor runs the full checks. This only says what is still blank.
export function nextStep({ missing, isPublished }: DeskArticle) {
  if (missing.length > 3) return `${missing.length} fields left to fill in`;
  if (missing.length) return `Needs a ${list.format(missing)}`;
  return isPublished ? "Edits ready to review" : "Ready to review";
}

const relative = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });
const units = [
  ["minute", 60_000, 60],
  ["hour", 3_600_000, 24],
  ["day", 86_400_000, 7],
] as const;
const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Africa/Lagos",
});

// Recent edits read as "2 hours ago". Older ones use the date.
export function editedAt(value: string, now = Date.now()) {
  const age = Math.max(0, now - Date.parse(value));
  if (age < 60_000) return "just now";
  for (const [unit, size, limit] of units) {
    const count = Math.floor(age / size);
    if (count < limit) return relative.format(-count, unit);
  }
  return date.format(new Date(value));
}

export function calendarDate(value: string) {
  return date.format(new Date(value));
}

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
