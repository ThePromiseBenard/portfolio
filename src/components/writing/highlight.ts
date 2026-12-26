import { bundledLanguages, codeToHtml, type BundledLanguage } from "shiki";
import type { Code } from "@/sanity/sanity.types";

const aliases: Record<string, string> = { golang: "go", batchfile: "bat", mysql: "sql" };

export async function highlight(block: Code) {
  const { code, language = "text", highlightedLines } = block;
  if (!code) return;
  const name = aliases[language] ?? language;
  const lang = Object.hasOwn(bundledLanguages, name) ? (name as BundledLanguage) : "text";
  return codeToHtml(code, {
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
}
