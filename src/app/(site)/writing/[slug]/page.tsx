import "katex/dist/katex.min.css";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articleComponents } from "@/components/writing/body";
import { CodeBlock } from "@/components/writing/code-block";
import { ArticleReader } from "@/components/writing/reader";
import { profile } from "@/content/profile";
import { categoryName } from "@/sanity/categories";
import { dataset, projectId } from "@/sanity/project";
import { getArticle } from "@/sanity/published";

const components = articleComponents(CodeBlock);

type Props = PageProps<"/writing/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const { seoTitle: title, description, sharingImage } = article;
  const images = sharingImage?.asset
    ? [
        {
          url: createImageUrlBuilder({ projectId, dataset })
            .image(sharingImage)
            .width(1200)
            .height(630)
            .fit("crop")
            .format("jpg")
            .url(),
          alt: sharingImage.alt,
          width: 1200,
          height: 630,
        },
      ]
    : undefined;
  return {
    title,
    description,
    authors: [{ name: profile.name }],
    openGraph: {
      type: "article",
      title,
      description,
      images,
      authors: [profile.name],
      publishedTime: article.publishedAt,
      modifiedTime: article._updatedAt,
      section: categoryName(article.category),
      tags: article.tags ?? undefined,
    },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  return <ArticleReader article={article} components={components} />;
}
