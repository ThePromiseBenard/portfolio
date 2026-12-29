import Link from "next/link";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { readingStats } from "@/lib/reading";
import { categoryName } from "@/sanity/categories";
import type { ARTICLE_QUERY_RESULT } from "@/sanity/sanity.types";
import { ArticleBody, ArticleFigure, articleSections, type BodyComponents } from "./body";
import { Contents } from "./contents";
import { ShareArticle } from "./copy-button";
import { PublicationDate } from "./date";
import styles from "./reader.module.css";
import shared from "@/components/portfolio/sections.module.css";

type Props = {
  article: Partial<NonNullable<ARTICLE_QUERY_RESULT>>;
  components: BodyComponents;
  preview?: boolean;
  shareUrl?: string;
};

export function ArticleReader({ article, components, preview, shareUrl }: Props) {
  const linkProps = preview
    ? { target: "_blank", rel: "noopener noreferrer", prefetch: false }
    : {};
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
  const sections = articleSections(body);
  const furtherReading = related?.length ? related : article.suggestions;
  const work = projects.filter((p) => relatedProjects?.includes(p.slug));
  return (
    <div className={styles.viewport}>
      <article className={styles.reader}>
        <header>
          <div className={styles.tools}>
            <Link {...linkProps} href="/writing" className={shared.link}>
              All writing
            </Link>
            {!preview && shareUrl && title && <ShareArticle title={title} url={shareUrl} />}
          </div>
          <h1>{title?.trim() || "Untitled article"}</h1>
          <div className={styles.byline}>
            <span>
              <Link {...linkProps} href="/">
                {profile.alias}
              </Link>
              {category && categoryName(category) && (
                <Link {...linkProps} href={{ pathname: "/writing", query: { category } }}>
                  {categoryName(category)}
                </Link>
              )}
            </span>
            <span>
              {publishedAt && Number.isFinite(Date.parse(publishedAt)) && (
                <PublicationDate value={publishedAt} />
              )}
              {minutes > 0 && <span>{minutes} min read</span>}
            </span>
          </div>
          {summary && <p className={styles.lead}>{summary}</p>}
        </header>
        {cover && <ArticleFigure image={cover} cover />}
        {body?.length ? (
          <div className={styles.reading}>
            {sections.length >= 3 && <Contents sections={sections} preview={preview} />}
            <ArticleBody body={body} components={components} />
          </div>
        ) : preview ? (
          <p>Start writing in the editor to see your essay here.</p>
        ) : null}
        <footer className={styles.end}>
          {!!tags?.length && (
            <p>
              Topics <span>{tags.join(" · ")}</span>
            </p>
          )}
          {work.length > 0 && (
            <p>
              Related work
              <span>
                {work.map((project) => (
                  <Link {...linkProps} key={project.slug} href={`/work/${project.slug}`}>
                    {project.name}
                  </Link>
                ))}
              </span>
            </p>
          )}
          {!!furtherReading?.length && (
            <section>
              <h2>{related?.length ? "Related essays" : "Keep reading"}</h2>
              {furtherReading.map((item) => (
                <Link {...linkProps} key={item._id} href={`/writing/${item.slug}`}>
                  {item.title}
                </Link>
              ))}
            </section>
          )}
          <Link {...linkProps} href="/writing" className={shared.link}>
            All writing
          </Link>
        </footer>
      </article>
    </div>
  );
}
