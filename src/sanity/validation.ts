import { getPublishedId, type ValidationContext } from "sanity";
import { projects } from "../content/projects";

export function nonBlank(value: string | undefined) {
  return value === undefined || !!value.trim() || "Enter text or clear this field.";
}

export function validateSlug(value: { current?: string } | undefined) {
  const slug = value?.current;
  if (!slug) return true; // Sanity checks presence and uniqueness for slug fields.
  if (slug.length > 96) return "Keep the URL slug to 96 characters or fewer.";
  return (
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    "Use lowercase letters, numbers and single hyphens."
  );
}

export function validateTags(tags: unknown[] | undefined) {
  const normalized = tags?.map((tag) =>
    typeof tag === "string" ? tag.trim().toLowerCase() : "",
  );
  if (!normalized) return true;
  if (normalized.includes("")) return "Remove empty tags.";
  return (
    new Set(normalized).size === normalized.length ||
    "Use each tag once, regardless of capitalisation."
  );
}

export function validateProjects(slugs: unknown[] | undefined) {
  return (
    !slugs ||
    slugs.every((slug) => projects.some((project) => project.slug === slug)) ||
    "Select a project from the portfolio."
  );
}

export function validateRelatedArticles(
  refs: unknown[] | undefined,
  { document }: ValidationContext,
) {
  if (!document || !refs) return true;
  const current = getPublishedId(document._id);
  const ids = new Set<string>();
  for (const ref of refs) {
    if (!ref || typeof ref !== "object" || !("_ref" in ref) || typeof ref._ref !== "string") {
      return "Select an article or remove the empty reference.";
    }
    const id = getPublishedId(ref._ref);
    if (id === current) return "Choose a different article to link to.";
    if (ids.has(id)) return "Link to each article only once.";
    ids.add(id);
  }
  return true;
}

export function validateBody(blocks: unknown[] | undefined) {
  if (!blocks) return true;
  const hasContent = blocks.some((block) => {
    if (!block || typeof block !== "object" || !("_type" in block)) return false;
    if (block._type !== "block") return true;
    return (
      "children" in block &&
      Array.isArray(block.children) &&
      block.children.some(
        (child) =>
          child?._type === "equation" ||
          (typeof child?.text === "string" && child.text.trim()),
      )
    );
  });
  return hasContent || "Add some content to the article.";
}

export function youtubeVideoId(value: string | undefined) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname.replace(/\/$/, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = path.slice(1);
  } else if (host === "youtube.com" || host === "m.youtube.com") {
    id =
      path === "/watch"
        ? url.searchParams.get("v")
        : (path.match(/^\/(?:embed|shorts|live)\/([^/]+)$/)?.[1] ?? null);
  } else if (host === "youtube-nocookie.com" && path.startsWith("/embed/")) {
    id = path.slice("/embed/".length);
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

type Publication = { slug?: string; publishedAt?: string };

// Compare only against the published version. Drafts remain editable until first publish.
export async function validatePublication(_value: unknown, context: ValidationContext) {
  const { document, getClient, signal } = context;
  if (!document) return true;
  const id = getPublishedId(document._id);
  if (id === document._id) return true;
  const previous = await getClient({ apiVersion: "2026-02-01" })
    .withConfig({ perspective: "published", useCdn: false })
    .fetch<Publication | null>(
      '*[_id == $id][0]{"slug": slug.current, publishedAt}',
      { id },
      { signal },
    );
  if (!previous) return true;
  const issues = [];
  const slug = document.slug;
  if (
    previous.slug &&
    (!slug ||
      typeof slug !== "object" ||
      !("current" in slug) ||
      slug.current !== previous.slug)
  ) {
    issues.push({
      path: ["slug"],
      message: `Keep the published slug “${previous.slug}” so existing links keep working.`,
    });
  }
  if (
    previous.publishedAt &&
    Date.parse(String(document.publishedAt)) !== Date.parse(previous.publishedAt)
  ) {
    issues.push({
      path: ["publishedAt"],
      message: `Keep the original publication time (${previous.publishedAt}).`,
    });
  }
  return issues.length ? issues : true;
}
