import { ChevronDownIcon } from "@sanity/icons/ChevronDown";
import { ComposeIcon } from "@sanity/icons/Compose";
import { SearchIcon } from "@sanity/icons/Search";
import { useEffect, useState } from "react";
import { useDocumentStore, useWorkspace } from "sanity";
import { IntentLink } from "sanity/router";
import { Bar, LoadingStatus } from "../components/skeleton";
import { categories } from "./categories";
import {
  calendarDate,
  DESK_QUERY,
  deskArticles,
  deskFilters,
  editedAt,
  nextStep,
  searchArticles,
} from "./desk-model";

type Articles = ReturnType<typeof deskArticles>;
type Filter = keyof typeof deskFilters;
const filters = Object.keys(deskFilters) as Filter[];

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
        next: (result) => {
          const list = deskArticles(result);
          rememberCounts(list);
          setArticles(list);
        },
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
            <small>{dataset}</small>
            <h1>
              Writing <em>desk</em>
            </h1>
          </div>
          <IntentLink intent="create" params={{ type: "article" }}>
            <ComposeIcon aria-hidden="true" /> New article
          </IntentLink>
        </header>
        {articles === null ? (
          <DeskSkeleton />
        ) : articles === "error" ? (
          <p role="alert">
            Couldn’t load your articles.{" "}
            <button type="button" onClick={retry}>
              Try again
            </button>
          </p>
        ) : (
          <>
            <Unfinished
              articles={articles.filter(deskFilters.Drafts).slice(0, unfinishedLimit)}
            />
            <ArticleList articles={articles} />
          </>
        )}
      </div>
    </section>
  );
}

const countsKey = "writing-desk:counts";
const unfinishedLimit = 3;

// The last visit is the best guess at how much is about to arrive.
function rememberCounts(articles: Articles) {
  const drafts = articles.filter(deskFilters.Drafts).length;
  try {
    localStorage.setItem(countsKey, JSON.stringify([drafts, articles.length]));
  } catch {
    // Private windows can refuse storage. The defaults below still apply.
  }
}

function lastCounts(): [unfinished: number, rows: number] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(countsKey) ?? "");
    if (Array.isArray(saved) && saved.every((count) => Number.isInteger(count)))
      return [Math.min(saved[0], unfinishedLimit), Math.min(saved[1], 12)];
  } catch {
    // Nothing saved yet.
  }
  return [unfinishedLimit, 8];
}

function DeskSkeleton() {
  const [[unfinished, rows]] = useState(lastCounts);
  return (
    <div aria-busy="true">
      <LoadingStatus>Loading articles…</LoadingStatus>
      <div aria-hidden="true" inert>
        {unfinished > 0 && (
          <section data-unfinished>
            <h2>Pick up where you left off</h2>
            <ul>
              {Array.from({ length: unfinished }, (_, index) => (
                <li key={index}>
                  <a>
                    <span>
                      <Bar width="84px" />
                    </span>
                    <strong>
                      <Bar width={index % 2 ? "64%" : "82%"} />
                    </strong>
                    <span>
                      <Bar width="58%" />
                    </span>
                    <time>
                      <Bar width="108px" />
                    </time>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ArticleList articles={[]} loadingRows={rows} />
      </div>
    </div>
  );
}

function Unfinished({ articles }: { articles: Articles }) {
  if (!articles.length) return null;
  return (
    <section data-unfinished aria-labelledby="unfinished">
      <h2 id="unfinished">Pick up where you left off</h2>
      <ul>
        {articles.map((article) => (
          <li key={article.id}>
            <IntentLink intent="edit" params={{ type: "article", id: article.id }}>
              <span data-state={article.status}>{article.status}</span>
              <strong>{article.title}</strong>
              <span>{nextStep(article)}</span>
              <time dateTime={article.updatedAt}>Edited {editedAt(article.updatedAt)}</time>
            </IntentLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ArticleList({
  articles,
  loadingRows = 0,
}: {
  articles: Articles;
  loadingRows?: number;
}) {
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

  if (!articles.length && !loadingRows) {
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
              {name} <span>{loadingRows ? "–" : count}</span>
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
        <span data-select>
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
          <ChevronDownIcon aria-hidden="true" />
        </span>
        <span data-select>
          <select
            aria-label="Sort articles"
            value={order}
            onChange={(event) => setOrder(event.currentTarget.value)}
          >
            <option value="edited">Last edited</option>
            <option value="published">First published</option>
            <option value="title">Title A–Z</option>
          </select>
          <ChevronDownIcon aria-hidden="true" />
        </span>
      </div>
      <div data-result>
        <span role={loadingRows ? undefined : "status"}>
          {loadingRows ? (
            <Bar width="74px" />
          ) : matches.length ? (
            `${matches.length} ${matches.length === 1 ? "article" : "articles"}`
          ) : (
            "No matching articles."
          )}
        </span>
        {filtered && (
          <button type="button" onClick={reset}>
            Clear filters
          </button>
        )}
      </div>
      <ul data-library aria-label="Articles">
        {Array.from({ length: loadingRows }, (_, index) => (
          <li key={index}>
            <a>
              <strong>
                <Bar width={(["62%", "78%", "51%", "70%"] as const)[index % 4]!} />
              </strong>
              <span>
                <Bar width="86px" />
              </span>
              <span>
                <Bar width="72px" />
              </span>
              <time>
                <Bar width="104px" />
              </time>
            </a>
          </li>
        ))}
        {matches.map(({ id, title, category, status, updatedAt, publishedAt, liveSlug }) => (
          <li key={id}>
            <IntentLink intent="edit" params={{ type: "article", id }}>
              <strong>{title}</strong>
              <span>{category ?? "Uncategorised"}</span>
              <span data-state={status}>{status}</span>
              {order === "published" && publishedAt ? (
                <time dateTime={publishedAt}>Published {calendarDate(publishedAt)}</time>
              ) : (
                <time dateTime={updatedAt}>Edited {editedAt(updatedAt)}</time>
              )}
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
