import { Selection } from "@/components/portfolio/sections";
import { reportFailure } from "@/lib/monitoring";
import { connection } from "next/server";
import { categoryName } from "@/sanity/categories";
import { getRecentArticles } from "@/sanity/published";

export async function RecentWriting() {
  await connection();
  // The introduction is still usable if the writing service is offline.
  const articles = await getRecentArticles().catch((error) => {
    reportFailure("/", "sanity", error);
    return [];
  });
  if (!articles.length) return null;

  return (
    <Selection
      heading="Writing"
      href="/writing"
      action="All essays"
      items={articles.map((article) => ({
        href: `/writing/${article.slug}`,
        label: categoryName(article.category) ?? "Essay",
        title: article.title,
      }))}
    />
  );
}
