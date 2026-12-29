"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import shared from "@/components/portfolio/sections.module.css";
import { paginate } from "@/lib/pagination";
import { categories, categoryName } from "@/sanity/categories";
import type { ARCHIVE_QUERY_RESULT } from "@/sanity/sanity.types";
import { PublicationDate } from "./date";
import { EssayLink } from "./essay-link";
import { Pagination, showInPlace } from "./pagination";
import styles from "./writing.module.css";

export function EssayList({ articles }: { articles: ARCHIVE_QUERY_RESULT }) {
  const params = useSearchParams();
  const topics = categories.filter((topic) =>
    articles.some((item) => item.category === topic.value),
  );
  const selected =
    topics.length > 1 && topics.find((topic) => topic.value === params.get("category"));
  const visible = selected
    ? articles.filter((item) => item.category === selected.value)
    : articles;
  const { items, page, total } = paginate(visible, params.get("page"));
  return (
    <section id="essays" tabIndex={-1} className={styles.archive} aria-label="Essays">
      {topics.length > 1 && (
        <nav className={styles.topics} aria-label="Filter essays by category">
          <Link
            href="/writing"
            prefetch={false}
            onClick={showInPlace}
            aria-current={!selected ? "page" : undefined}
          >
            All
          </Link>
          {topics.map(({ title, value }) => (
            <Link
              key={value}
              href={{ pathname: "/writing", query: { category: value } }}
              prefetch={false}
              onClick={showInPlace}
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
              <EssayLink essay={item} />
            </h2>
            <p>{item.summary}</p>
          </div>
        </article>
      ))}
      <Pagination page={page} total={total} category={selected ? selected.value : undefined} />
    </section>
  );
}
