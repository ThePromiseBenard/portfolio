import { renderToString } from "katex";

export function typeset(source: string, displayMode = false) {
  if (!source.trim() || source.length > 2000) return null;
  try {
    return renderToString(source, {
      displayMode,
      trust: false,
      throwOnError: true,
      strict: "error",
      maxExpand: 500,
      maxSize: 10,
    });
  } catch {
    return null;
  }
}

export function renderFormula(source: string, displayMode = false) {
  const html = typeset(source, displayMode);
  // The only markup here is KaTeX output with trusted commands disabled.
  return html ? <span dangerouslySetInnerHTML={{ __html: html }} /> : null;
}
