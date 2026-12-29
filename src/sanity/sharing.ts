import { profile } from "../content/profile";
import { categoryName } from "./categories";
import type { Article } from "./sanity.types";
import { validSlug } from "./slug";

// Mirror the public ARTICLE_QUERY fallbacks while a draft can still be incomplete.
export function sharingDetails({
  title,
  summary,
  seo,
  category,
  cover,
  slug,
}: Partial<Article>) {
  const headline = seo?.title?.trim() || title?.trim();
  const description = seo?.description?.trim() || summary?.trim();
  const image = seo?.image?.asset?._ref ? seo.image : cover?.asset?._ref ? cover : undefined;
  return {
    title: headline,
    searchTitle: headline ? `${headline} · ${profile.name}` : undefined,
    description,
    path: slug?.current && validSlug(slug.current) ? `/writing/${slug.current}` : undefined,
    image,
    source: image
      ? image === seo?.image
        ? "Sharing image"
        : "Cover image"
      : "Generated card",
    label: categoryName(category) ?? "Writing",
  };
}
