import { pages } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { paginate } from "@/lib/pagination";
import { reportFailure } from "@/lib/monitoring";
import Link from "next/link";
import { Suspense } from "react";
import { Opening } from "@/components/portfolio/opening";
import shared from "@/components/portfolio/sections.module.css";
import { PublicationDate } from "@/components/writing/date";
import { Pagination } from "@/components/writing/pagination";
import styles from "@/components/writing/writing.module.css";
import { profile } from "@/content/profile";
import { categories, categoryName } from "@/sanity/categories";
import { getArchive } from "@/sanity/published";

export const metadata = pageMetadata("/writing");

type Props = Pick<PageProps<"/writing">, "searchParams">;

export default function Writing({ searchParams }: Props) {
  return (
    <>
      <Opening section="writing" label={profile.writingLabel} title={<em>Writing.</em>}>
        {pages["/writing"].description}
      </Opening>
      <Suspense
        fallback={
          <p className={styles.notice} role="status">
            Loading essays…
          </p>
        }
      >
        <Archive searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Archive({ searchParams }: Props) {
  const { category, page: requested } = await searchParams;
  const articles = await getArchive().catch((error) => {
    reportFailure("/writing", "sanity", error);
    return null;
  });
  if (!articles) {
    return (
      <section className={styles.notice} role="alert">
        <h2>Essays are temporarily unavailable.</h2>
        <form action="/writing" method="get">
          {typeof category === "string" && (
            <input type="hidden" name="category" value={category} />
          )}
          {typeof requested === "string" && (
            <input type="hidden" name="page" value={requested} />
          )}
          <button type="submit" className={shared.link}>
            Try again
          </button>
        </form>
      </section>
    );
  }
  if (!articles.length) {
    return (
      <section className={styles.notice}>
        <h2>No essays published yet.</h2>
        <p>
          In the meantime, you can{" "}
          <a href={profile.youtube}>watch my web development lessons on YouTube</a>.
        </p>
      </section>
    );
  }
  const topics = categories.filter((topic) =>
    articles.some((item) => item.category === topic.value),
  );
  const selected = topics.length > 1 && topics.find((topic) => topic.value === category);
  const visible = selected
    ? articles.filter((item) => item.category === selected.value)
    : articles;
  const { items, page, total } = paginate(visible, requested);
  return (
    <section id="essays" tabIndex={-1} className={styles.archive} aria-label="Essays">
      {topics.length > 1 && (
        <nav className={styles.topics} aria-label="Filter essays by category">
          <Link scroll={false} href="/writing" aria-current={!selected ? "page" : undefined}>
            All
          </Link>
          {topics.map(({ title, value }) => (
            <Link
              scroll={false}
              key={value}
              href={{ pathname: "/writing", query: { category: value } }}
              aria-current={selected && selected.value === value ? "page" : undefined}
            >
              {title}
            </Link>
          ))}
        </nav>
      )}
      {items.map((item) => (
        <article key={item._id} className={shared.entry}>
          <div className={shared.side}>
            {categoryName(item.category) && (
              <span className={shared.label}>{categoryName(item.category)}</span>
            )}
            <PublicationDate value={item.publishedAt} />
          </div>
          <div>
            <h2>
              <Link href={`/writing/${item.slug}`}>{item.title}</Link>
            </h2>
            <p>{item.summary}</p>
          </div>
        </article>
      ))}
      <Pagination page={page} total={total} category={selected ? selected.value : undefined} />
    </section>
  );
}
