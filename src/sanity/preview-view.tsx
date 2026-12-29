"use client";

import {
  type ComponentProps,
  createContext,
  lazy,
  Suspense,
  useContext,
  useEffect,
  useState,
} from "react";
import { useClient, useDocumentStore } from "sanity";
import type { UserViewComponent } from "sanity/structure";
import { Bar, Lines, LoadingStatus } from "../components/skeleton";
import { RELATED_QUERY } from "./queries";
import type { Article, RELATED_QUERY_RESULT, Story } from "./sanity.types";

const PreviewPane = lazy(() => import("./preview-pane"));
const StoryPane = lazy(() => import("./story-pane"));
const SharingPane = lazy(() => import("./sharing-pane"));
export const SiteHost = createContext("");

// Sanity loads this file outside the browser too, so these use the attributes styled in
// studio.module.css instead of importing the panes' own styles.
function PreviewSkeleton({ version, title }: { version?: string; title?: string }) {
  return (
    <div data-pane-loading="preview" aria-busy="true">
      <LoadingStatus>Opening preview…</LoadingStatus>
      <div>
        <span>{version ? `${version} preview` : <Bar width="92px" />}</span>
      </div>
      <div data-portrait="dark">
        <div>
          <p>
            <Bar width="76px" />
          </p>
          <h1>{title?.trim() || <Lines widths={["92%", "58%"]} />}</h1>
          <p>
            <Bar width="62%" />
          </p>
          <div>
            <Lines widths={["98%", "94%", "99%", "92%", "61%"]} />
          </div>
          <div>
            <Lines widths={["96%", "99%", "93%", "42%"]} />
          </div>
        </div>
      </div>
    </div>
  );
}

function StorySkeleton({ version }: { version?: string }) {
  return (
    <div data-pane-loading="preview" aria-busy="true">
      <LoadingStatus>Opening preview…</LoadingStatus>
      <div>
        <span>{version ? `${version} preview` : <Bar width="92px" />}</span>
      </div>
      <div data-portrait="dark" />
    </div>
  );
}

function SharingSkeleton() {
  return (
    <div data-pane-loading="sharing" aria-busy="true">
      <LoadingStatus>Opening sharing preview…</LoadingStatus>
      <div aria-hidden="true">
        <h2>Search result</h2>
        <div data-block />
        <p>
          <Lines widths={["100%", "100%"]} />
        </p>
        <h2>Social card</h2>
        <div data-block />
      </div>
    </div>
  );
}

// Until a document arrives, the view receives the same value as for an empty one.
function useDocumentReady(id: string, type: string) {
  const store = useDocumentStore();
  const [readyId, setReadyId] = useState<string>();
  useEffect(() => {
    const subscription = store.pair.editState(id, type).subscribe({
      next: (state) => state.ready && setReadyId(id),
      // Show whatever Sanity has instead of loading forever.
      error: () => setReadyId(id),
    });
    return () => subscription.unsubscribe();
  }, [store, id, type]);
  return readyId === id;
}

export const SharingPreview: UserViewComponent = ({ document, documentId, schemaType }) => {
  const host = useContext(SiteHost);
  const ready = useDocumentReady(documentId, schemaType.name);
  if (!ready) return <SharingSkeleton />;
  return (
    <Suspense fallback={<SharingSkeleton />}>
      <SharingPane article={document.displayed as Partial<Article>} host={host} />
    </Suspense>
  );
};

// Sanity 7.1 fills in `historical` for every document, so compare revisions instead.
function displayedVersion({
  displayed,
  draft,
  published,
}: ComponentProps<UserViewComponent>["document"]) {
  if (!displayed._rev || displayed._rev === draft?._rev) return "Draft";
  return displayed._rev === published?._rev ? "Published" : "History";
}

export const StoryPreview: UserViewComponent = ({ document, documentId, schemaType }) => {
  const ready = useDocumentReady(documentId, schemaType.name);
  const version = displayedVersion(document);
  const loading = <StorySkeleton version={ready ? version : undefined} />;
  if (!ready) return loading;
  return (
    <Suspense fallback={loading}>
      <StoryPane story={document.displayed as Partial<Story>} version={version} />
    </Suspense>
  );
};

// Sanity authorizes the open document. Draft text never travels to a site route.
export const ArticlePreview: UserViewComponent = ({ document, documentId, schemaType }) => {
  const ready = useDocumentReady(documentId, schemaType.name);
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
  const version = displayedVersion(document);
  const loading = (
    <PreviewSkeleton version={ready ? version : undefined} title={article.title} />
  );
  if (!ready) return loading;
  return (
    <Suspense fallback={loading}>
      <PreviewPane article={article} version={version} related={related} />
    </Suspense>
  );
};
