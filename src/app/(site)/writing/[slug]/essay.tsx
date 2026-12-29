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

const components = articleComponents(CodeBlock);

type Props = { params: Promise<{ slug: string }> };

export async function essayPageMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  return essayMetadata(slug, article);
}

export async function Essay({ params }: Props) {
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
