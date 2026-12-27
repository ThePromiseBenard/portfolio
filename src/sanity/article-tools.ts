import type { Path } from "sanity";
import type { Article, ArticleImage } from "./sanity.types";

type Entry = { label: string; path: Path; text: string };
type Picture = { label: string; path: Path; image: ArticleImage };

// Keyed paths survive reordering while a collaborator edits the document.
export function articleTools(article: Partial<Article> = {}) {
  const outline: Entry[] = [];
  const images: Picture[] = [];
  if (article.cover) images.push({ label: "Cover", path: ["cover"], image: article.cover });
  let inlineCount = 0;
  for (const block of article.body ?? []) {
    const path: Path = ["body", { _key: block._key }];
    switch (block._type) {
      case "block": {
        const children = block.children ?? [];
        if (block.style === "h2" || block.style === "h3") {
          const text = children
            .map((child) => (child._type === "span" ? child.text : child.latex))
            .join("");
          outline.push({
            label: block.style.toUpperCase(),
            path,
            text: text || "Untitled heading",
          });
        }
        for (const child of children) {
          if (child._type === "equation")
            outline.push({
              label: "Inline equation",
              path: [...path, "children", { _key: child._key }, "latex"],
              text: child.latex || "Empty equation",
            });
        }
        break;
      }
      case "articleImage":
        images.push({ label: `Body image ${++inlineCount}`, path, image: block });
        break;
      case "code": {
        const lines = block.code?.split("\n").length ?? 0;
        outline.push({
          label: block.language || "Code",
          path,
          text: [block.filename, `${lines} ${lines === 1 ? "line" : "lines"}`]
            .filter(Boolean)
            .join(" · "),
        });
        break;
      }
      case "equation":
        outline.push({
          label: "Equation",
          path: [...path, "latex"],
          text: block.latex || "Empty equation",
        });
        break;
      case "youtube":
        outline.push({ label: "Video", path, text: block.title || "Untitled video" });
        break;
      case "callout":
        outline.push({ label: "Callout", path, text: block.text || "Empty callout" });
        break;
    }
  }
  if (article.seo?.image)
    images.push({ label: "Sharing image", path: ["seo", "image"], image: article.seo.image });
  return { outline, images };
}

// Copy editorial metadata with the reference, never the array key or upload state.
export function coverFromImage({
  asset,
  alt,
  caption,
  crop,
  hotspot,
}: ArticleImage): ArticleImage {
  return {
    _type: "articleImage",
    asset,
    alt,
    ...(caption ? { caption } : {}),
    ...(crop ? { crop } : {}),
    ...(hotspot ? { hotspot } : {}),
  };
}
