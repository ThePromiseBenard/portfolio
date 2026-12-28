import { connection } from "next/server";
import { reportFailure } from "@/lib/monitoring";
import { feedTitle, pages, siteUrl } from "@/lib/site";
import { categoryName } from "@/sanity/categories";
import { getArchive } from "@/sanity/published";
import { validSlug } from "@/sanity/slug";

function xml(text: string) {
  return Array.from(text)
    .filter((c) => c >= " " || "\n\r\t".includes(c))
    .join("")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET() {
  await connection();
  const articles = await getArchive().catch((error) => {
    reportFailure("/rss.xml", "sanity", error);
    return null;
  });
  if (!articles)
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  const items = articles
    .filter(({ slug }) => validSlug(slug))
    .map((article) => {
      const link = xml(siteUrl(`/writing/${article.slug}`));
      return `<item>
      <title>${xml(article.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${xml(article.summary)}</description>
      <category>${xml(categoryName(article.category) ?? "Writing")}</category>
      <pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>
    </item>`;
    });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(feedTitle)}</title>
    <link>${xml(siteUrl("/writing"))}</link>
    <atom:link href="${xml(siteUrl("/rss.xml"))}" rel="self" type="application/rss+xml"/>
    <description>${xml(pages["/writing"].description)}</description>
    <language>en</language>
    ${items.join("\n    ")}
  </channel>
</rss>`;
  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
