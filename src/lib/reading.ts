import type { Article } from "../sanity/sanity.types";

// Join adjacent spans before counting. Formatting can split a word across spans.
export function readingStats(body: Article["body"] = []) {
  let words = 0;
  for (const block of body) {
    let text = "";
    if (block._type === "block") {
      text = (block.children ?? [])
        .map((child) => (child._type === "span" ? child.text : " "))
        .join("");
    }
    if (block._type === "callout") text = block.text ?? "";
    if (block._type === "articleImage") text = block.caption ?? "";
    words += text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  }
  return { words, minutes: Math.ceil(words / 220) };
}
