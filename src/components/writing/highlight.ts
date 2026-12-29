import {
  bundledLanguages,
  createBundledHighlighter,
  createJavaScriptRegexEngine,
  createSingletonShorthands,
  guessEmbeddedLanguages,
  type BundledLanguage,
} from "shiki";
import type { Code } from "@/sanity/sanity.types";

// Workers cannot compile Shiki's default WebAssembly engine at request time.
const createHighlighter = createBundledHighlighter({
  langs: bundledLanguages,
  themes: {
    "github-light": () => import("shiki/themes/github-light.mjs"),
    "github-dark": () => import("shiki/themes/github-dark.mjs"),
  },
  engine: () => createJavaScriptRegexEngine(),
});
const { codeToHtml } = createSingletonShorthands(createHighlighter, {
  guessEmbeddedLanguages,
});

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
