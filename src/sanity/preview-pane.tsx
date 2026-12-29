"use client";

import { useEffect, useState } from "react";
import { articleComponents } from "@/components/writing/body";
import { CodeFrame } from "@/components/writing/code-frame";
import { ArticleReader } from "@/components/writing/reader";
import { PreviewFrame, type Version } from "./preview-frame";
import type { Article, Code, RELATED_QUERY_RESULT } from "./sanity.types";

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
  version: Version;
  related: RELATED_QUERY_RESULT;
};

export default function PreviewPane({ article, version, related }: Props) {
  return (
    <PreviewFrame version={version} label="Article preview">
      <ArticleReader preview components={components} article={{ ...article, related }} />
    </PreviewFrame>
  );
}
