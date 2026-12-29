import type { Code } from "@/sanity/sanity.types";
import { CodeFrame } from "./code-frame";
import { highlight } from "./highlight";

export async function CodeBlock({ block }: { block: Code }) {
  return <CodeFrame block={block} html={await highlight(block)} />;
}
