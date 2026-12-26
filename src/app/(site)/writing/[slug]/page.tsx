import "katex/dist/katex.min.css";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody, ArticleFigure } from "@/components/writing/body";
import { PublicationDate } from "@/components/writing/date";
import styles from "@/components/writing/reader.module.css";
import shared from "@/components/writing/writing.module.css";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { readingStats } from "@/lib/reading";
import { categoryName } from "@/sanity/categories";
import { dataset, projectId } from "@/sanity/project";
import { getArticle } from "@/sanity/published";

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
  const {
    title,
    category,
    publishedAt,
    summary,
    body,
    cover,
    tags,
    related,
    relatedProjects,
  } = article;
  const { minutes } = readingStats(body);
  const work = projects.filter((p) => relatedProjects?.includes(p.slug));
  return (
    <article className={styles.reader}>
      <header>
        <Link href="/writing" className={shared.link}>
          All writing
        </Link>
        <h1>{title}</h1>
        <div className={styles.byline}>
          <span>
            <Link href="/">{profile.name}</Link>
            <span>{categoryName(category)}</span>
          </span>
          <span>
            <PublicationDate value={publishedAt} />
            {minutes > 0 && <span>{minutes} min read</span>}
          </span>
        </div>
        <p className={styles.lead}>{summary}</p>
      </header>
      {cover && <ArticleFigure image={cover} cover />}
      <ArticleBody body={body} />
      <footer className={styles.end}>
        {!!tags?.length && (
          <p>
            Topics <span>{tags.join(" · ")}</span>
          </p>
        )}
        {work.length > 0 && (
          <p>
            Related work <span>{work.map((p) => p.name).join(" · ")}</span>
          </p>
        )}
        {!!related?.length && (
          <section>
            <h2>Related essays</h2>
            {related.map((item) => (
              <Link key={item._id} href={`/writing/${item.slug}`}>
                {item.title}
              </Link>
            ))}
          </section>
        )}
        <Link href="/writing" className={shared.link}>
          All writing
        </Link>
      </footer>
    </article>
  );
}
