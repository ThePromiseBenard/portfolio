import { ComposeIcon } from "@sanity/icons/Compose";
import { SearchIcon } from "@sanity/icons/Search";
import { useEffect, useState } from "react";
import { useDocumentStore, useWorkspace } from "sanity";
import { IntentLink } from "sanity/router";
import { categories } from "./categories";
import { DESK_QUERY, deskArticles, deskFilters, searchArticles } from "./desk-model";

type Articles = ReturnType<typeof deskArticles>;
type Filter = keyof typeof deskFilters;
const filters = Object.keys(deskFilters) as Filter[];

const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Africa/Lagos",
});

export function WritingDesk() {
  const store = useDocumentStore();
  const { dataset } = useWorkspace();
  const [articles, setArticles] = useState<Articles | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const subscription = store
      .listenQuery(
        { fetch: DESK_QUERY, listen: '*[_type == "article"]' },
        {},
        { perspective: "raw", apiVersion: "2026-02-01", tag: "writing-desk" },
      )
      .subscribe({
        next: (result) => setArticles(deskArticles(result)),
        error: () => setArticles("error"),
      });
    return () => subscription.unsubscribe();
  }, [store, attempt]);

  function retry() {
    setArticles(null);
    setAttempt((value) => value + 1);
  }

  return <DeskView dataset={dataset} articles={articles} retry={retry} />;
}

export function DeskView({
  dataset,
  articles,
  retry,
}: {
  dataset: string;
  articles: Articles | "error" | null;
  retry: () => void;
}) {
  return (
    <section data-desk aria-label="Writing desk">
      <div>
        <header>
          <div>
            <small>{dataset} dataset</small>
            <h1>
              Writing <em>desk</em>
            </h1>
          </div>
          <IntentLink intent="create" params={{ type: "article" }}>
            <ComposeIcon aria-hidden="true" /> New article
          </IntentLink>
        </header>
        {articles === null ? (
          <p role="status">Loading articles…</p>
        ) : articles === "error" ? (
          <p role="alert">
            Couldn’t load your articles.{" "}
            <button type="button" onClick={retry}>
              Try again
            </button>
          </p>
        ) : (
          <ArticleList articles={articles} />
        )}
      </div>
    </section>
  );
}

function ArticleList({ articles }: { articles: Articles }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [order, setOrder] = useState("edited");
  const results = searchArticles(articles, query, category, order);
  const matches = results.filter(deskFilters[filter]);
  const filtered = query.trim() || category || filter !== "All";

  function reset() {
    setFilter("All");
    setCategory("");
    setQuery("");
  }

  if (!articles.length) {
    return (
      <div data-empty>
        <h2>No articles yet</h2>
        <p>Choose New article to start writing. Sanity saves your work as a draft.</p>
      </div>
    );
  }

  return (
    <>
      <div data-filters role="group" aria-label="Filter articles by status">
        {filters.map((name) => {
          const count = results.filter(deskFilters[name]).length;
          return (
            <button
              key={name}
              type="button"
              aria-label={`${name}, ${count} ${count === 1 ? "article" : "articles"}`}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name} <span>{count}</span>
            </button>
          );
        })}
      </div>
      <div data-controls>
        <label>
          <SearchIcon aria-hidden="true" />
          <input
            aria-label="Search by title, category, tag or slug"
            placeholder="Search articles and tags"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
        <select
          aria-label="Category"
          value={category}
          onChange={(event) => setCategory(event.currentTarget.value)}
        >
          <option value="">All categories</option>
          {categories.map(({ title, value }) => (
            <option key={value} value={value}>
              {title}
            </option>
          ))}
          <option value="uncategorised">Uncategorised</option>
        </select>
        <select
          aria-label="Sort articles"
          value={order}
          onChange={(event) => setOrder(event.currentTarget.value)}
        >
          <option value="edited">Last edited</option>
          <option value="published">First published</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>
      <div data-result>
        <span role="status">
          {matches.length
            ? `${matches.length} ${matches.length === 1 ? "article" : "articles"}`
            : "No matching articles."}
        </span>
        {filtered && (
          <button type="button" onClick={reset}>
            Clear filters
          </button>
        )}
      </div>
      <ul aria-label="Articles">
        {matches.map(({ id, title, category, status, updatedAt, publishedAt, liveSlug }) => (
          <li key={id}>
            <IntentLink intent="edit" params={{ type: "article", id }}>
              <div>
                <strong>{title}</strong>
                <span>{category ?? "Uncategorised"}</span>
                {" · "}
                {order === "published" && publishedAt ? (
                  <time dateTime={publishedAt}>
                    Published {date.format(new Date(publishedAt))}
                  </time>
                ) : (
                  <time dateTime={updatedAt}>Edited {date.format(new Date(updatedAt))}</time>
                )}
              </div>
              <span data-state={status}>{status}</span>
            </IntentLink>
            {liveSlug && (
              <a
                href={`/writing/${liveSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View published article, ${title}`}
              >
                View live
              </a>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
