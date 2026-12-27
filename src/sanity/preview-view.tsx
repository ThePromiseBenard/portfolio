"use client";

import { createContext, lazy, Suspense, useContext, useEffect, useState } from "react";
import { useClient } from "sanity";
import type { UserViewComponent } from "sanity/structure";
import { RELATED_QUERY } from "./queries";
import type { Article, RELATED_QUERY_RESULT } from "./sanity.types";

const PreviewPane = lazy(() => import("./preview-pane"));
const SharingPane = lazy(() => import("./sharing-pane"));
export const SiteHost = createContext("");

export const SharingPreview: UserViewComponent = ({ document }) => {
  const host = useContext(SiteHost);
  return (
    <Suspense fallback={<p role="status">Opening sharing preview…</p>}>
      <SharingPane article={document.displayed as Partial<Article>} host={host} />
    </Suspense>
  );
};

// Sanity authorizes the open document. Draft text never travels to a site route.
export const ArticlePreview: UserViewComponent = ({ document }) => {
  const article = document.displayed as Partial<Article>;
  const client = useClient({ apiVersion: "2026-02-01" });
  const refs = article.relatedArticles?.map((ref) => ref._ref).filter(Boolean) ?? [];
  const key = refs.join(",");
  const [targets, setTargets] = useState<RELATED_QUERY_RESULT>([]);

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    client
      .fetch(
        RELATED_QUERY,
        { ids: key.split(",") },
        {
          perspective: "published",
          signal: controller.signal,
          stega: false,
        },
      )
      .then((result) => {
        if (!controller.signal.aborted) setTargets(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setTargets([]);
      });
    return () => controller.abort();
  }, [client, key]);

  const related = refs.flatMap((id) => targets.filter((item) => item._id === id));
  const version = document.historical
    ? "History"
    : document.draft || !document.published
      ? "Draft"
      : "Published";
  return (
    <Suspense fallback={<p role="status">Opening preview…</p>}>
      <PreviewPane article={article} version={version} related={related} />
    </Suspense>
  );
};
