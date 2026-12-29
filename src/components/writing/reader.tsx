import Link from "next/link";
import { profile } from "@/content/profile";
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
  const { title, category, publishedAt, body, cover, tags, related } = article;
  const { minutes } = readingStats(body);
  const sections = articleSections(body);
  const furtherReading = related?.length ? related : article.suggestions;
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
            <section className={styles.detail}>
              <h2 className={shared.label}>Topics</h2>
              <p>{tags.join("\u00a0· ")}</p>
            </section>
          )}
          <section className={styles.next}>
            <div>
              {!!furtherReading?.length && (
                <h2>{related?.length ? "Related essays" : "Keep reading"}</h2>
              )}
              <Link {...linkProps} href="/writing" className={shared.link}>
                All writing
              </Link>
            </div>
            {!!furtherReading?.length && (
              <ul>
                {furtherReading.map((item) => (
                  <li key={item._id}>
                    {categoryName(item.category) && (
                      <span className={shared.label}>{categoryName(item.category)}</span>
                    )}
                    <h3>
                      <Link {...linkProps} href={`/writing/${item.slug}`}>
                        {item.title}
                      </Link>
                    </h3>
                    <p>{item.summary}</p>
                    <PublicationDate value={item.publishedAt} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </footer>
      </article>
    </div>
  );
}
