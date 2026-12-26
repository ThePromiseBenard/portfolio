import { bundledLanguages, codeToHtml, type BundledLanguage } from "shiki";
import type { Code } from "@/sanity/sanity.types";
import { CopyCode } from "./copy-code";
import styles from "./reader.module.css";

const aliases: Record<string, string> = { golang: "go", batchfile: "bat", mysql: "sql" };

export async function CodeBlock({ block }: { block: Code }) {
  const { code, filename, language = "text", highlightedLines } = block;
  if (!code) return null;
  const name = aliases[language] ?? language;
  const lang = Object.hasOwn(bundledLanguages, name) ? (name as BundledLanguage) : "text";
  const html = await codeToHtml(code, {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
    transformers: [
      {
        line(node, line) {
          if (highlightedLines?.includes(line)) node.properties["data-highlighted"] = "true";
        },
      },
    ],
  });

  return (
    <figure className={styles.code}>
      <figcaption>
        <span>{filename || language}</span>
        <CopyCode text={code} />
      </figcaption>
      {/* Shiki escapes the source and emits token markup on the server. */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
