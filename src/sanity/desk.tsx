import { ComposeIcon } from "@sanity/icons/Compose";
import { SearchIcon } from "@sanity/icons/Search";
import { useEffect, useState } from "react";
import { useDocumentStore, useWorkspace } from "sanity";
import { IntentLink } from "sanity/router";
import { DESK_QUERY, deskArticles } from "./desk-model";

type Articles = ReturnType<typeof deskArticles>;
type Filter = "All" | "Drafts" | "Published";

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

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
  const lists = {
    All: articles,
    Drafts: articles.filter((article) => article.hasDraft),
    Published: articles.filter((article) => article.isPublished),
  };
  const search = query.trim().toLowerCase();
  const matches = lists[filter].filter((article) => article.searchText.includes(search));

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
      <div data-controls>
        <div role="group" aria-label="Filter articles">
          {(["All", "Drafts", "Published"] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-label={`${name}, ${lists[name].length} ${lists[name].length === 1 ? "article" : "articles"}`}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name} <span>{lists[name].length}</span>
            </button>
          ))}
        </div>
        <label>
          <SearchIcon aria-hidden="true" />
          <input
            aria-label="Search by title, category or slug"
            placeholder="Search articles"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
      </div>
      {matches.length === 0 ? (
        <p role="status">
          {search
            ? "No matching articles."
            : filter === "Drafts"
              ? "No drafts."
              : "No published articles."}{" "}
          <button
            type="button"
            onClick={() => {
              setFilter("All");
              setQuery("");
            }}
          >
            Clear filters
          </button>
        </p>
      ) : (
        <ul aria-label="Recently edited articles">
          {matches.map(({ id, title, category, hasDraft, isPublished, updatedAt }) => (
            <li key={id}>
              <IntentLink intent="edit" params={{ type: "article", id }}>
                <div>
                  <strong>{title}</strong>
                  <span>{category ?? "Uncategorised"}</span>
                </div>
                <span data-draft={hasDraft}>
                  {hasDraft ? (isPublished ? "Unpublished edits" : "Draft") : "Published"}
                </span>
                <time dateTime={updatedAt}>Edited {date.format(new Date(updatedAt))}</time>
              </IntentLink>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
