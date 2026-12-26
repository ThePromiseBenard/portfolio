import type { Code } from "@/sanity/sanity.types";
import { CopyCode } from "./copy-code";
import styles from "./reader.module.css";

export function CodeFrame({ block, html }: { block: Code; html?: string }) {
  const { code, filename, language = "text" } = block;
  if (!code) return null;
  return (
    <figure className={styles.code}>
      <figcaption>
        <span>{filename || language}</span>
        <CopyCode text={code} />
      </figcaption>
      {/* Shiki escapes the source and emits token markup for the selected theme. */}
      {html ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre>
          <code>{code}</code>
        </pre>
      )}
    </figure>
  );
}
