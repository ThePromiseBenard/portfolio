import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articleComponents } from "@/components/writing/body";
import { CodeBlock } from "@/components/writing/code-block";
import { ArticleReader } from "@/components/writing/reader";
import { StructuredData } from "@/components/portfolio/structured-data";
import { essayMetadata, essaySchema } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { getArticle } from "@/sanity/published";

// Let the server deliver the essay in the initial HTML, including to readers
// who cannot run the script that replaces a streamed loading shell.
export const instant = false;

const components = articleComponents(CodeBlock);

type Props = PageProps<"/writing/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  return essayMetadata(slug, article);
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  return (
    <>
      <StructuredData data={essaySchema(slug, article)} />
      <ArticleReader
        article={article}
        components={components}
        shareUrl={siteUrl(`/writing/${slug}`)}
      />
    </>
  );
}
