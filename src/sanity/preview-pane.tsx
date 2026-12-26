"use client";

import { useEffect, useState } from "react";
import { articleComponents } from "@/components/writing/body";
import { CodeFrame } from "@/components/writing/code-frame";
import { ArticleReader } from "@/components/writing/reader";
import type { Article, Code, RELATED_QUERY_RESULT } from "./sanity.types";
import styles from "./preview.module.css";

// Leave plain text visible while loading the grammar, or if a grammar fails.
function PreviewCode({ block }: { block: Code }) {
  const [result, setResult] = useState<{ block: Code; html?: string }>();
  useEffect(() => {
    if (!block.code) return;
    let current = true;
    const timer = setTimeout(async () => {
      const html = await import("@/components/writing/highlight")
        .then(({ highlight }) => highlight(block))
        .catch(() => undefined);
      if (current) setResult({ block, html });
    }, 150);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [block]);
  return <CodeFrame block={block} html={result?.block === block ? result.html : undefined} />;
}

const components = articleComponents(PreviewCode, true);

type Props = {
  article: Partial<Article>;
  version: "Draft" | "Published" | "History";
  related: RELATED_QUERY_RESULT;
};

export default function PreviewPane({ article, version, related }: Props) {
  const [light, setLight] = useState(false);
  const [phone, setPhone] = useState(false);

  return (
    <div className={styles.pane}>
      <div className={styles.bar} role="group" aria-label="Preview settings">
        <span>{version} preview</span>
        <button type="button" aria-pressed={phone} onClick={() => setPhone(!phone)}>
          Phone width
        </button>
        <button type="button" aria-pressed={light} onClick={() => setLight(!light)}>
          Light mode
        </button>
      </div>
      <section className={styles.scroll} tabIndex={0} aria-label="Article preview">
        <div
          className={styles.page}
          data-portrait={light ? "light" : "dark"}
          data-phone={phone}
        >
          <ArticleReader preview components={components} article={{ ...article, related }} />
        </div>
      </section>
    </div>
  );
}
