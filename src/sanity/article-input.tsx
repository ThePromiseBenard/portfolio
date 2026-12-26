import { useEffect, useState } from "react";
import { useDocumentStore, type ObjectInputProps } from "sanity";
import type { Article } from "./sanity.types";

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

type Input = ObjectInputProps<Partial<Article>>;
type Validation = { isValidating: boolean; validation: Input["validation"] };

export function ArticleInput(props: Input) {
  return (
    <>
      <ArticleStatus key={props.value?._id} {...props} />
      {props.renderDefault(props)}
    </>
  );
}

function ArticleStatus({ value, schemaType, onPathFocus }: Input) {
  const { pair } = useDocumentStore();
  const [status, setStatus] = useState<Validation | "error" | null>(null);
  const id = value?._id;

  // Root input props have no markers. Share the active editor's validation stream.
  useEffect(() => {
    if (!id) return;
    const subscription = pair
      .validation(id, "article", false, { listener: "document" })
      .subscribe({
        next: setStatus,
        error: () => setStatus("error"),
      });
    return () => subscription.unsubscribe();
  }, [pair, id]);

  return (
    <WritingStats
      value={value}
      schemaType={schemaType}
      onPathFocus={onPathFocus}
      status={status}
    />
  );
}

export function WritingStats({
  value,
  schemaType,
  onPathFocus,
  status,
}: Pick<Input, "value" | "schemaType" | "onPathFocus"> & {
  status: Validation | "error" | null;
}) {
  const { words, minutes } = readingStats(value?.body);
  const issues = new Map<string, Input["validation"][number]>();
  const validation = status && status !== "error" ? status.validation : [];
  for (const marker of validation) {
    if (marker.level !== "error") continue;
    const field = String(marker.path[0] ?? "");
    if (!issues.has(field)) issues.set(field, marker);
  }

  return (
    <div data-writing-stats>
      <span>
        {words.toLocaleString("en")} {words === 1 ? "word" : "words"}
        {minutes > 0 && <> · {minutes} min read</>}
      </span>
      <details>
        <summary>Before publishing{issues.size > 0 && ` (${issues.size})`}</summary>
        {status === "error" ? (
          <p>Couldn’t check this article. Reopen the editor to try again.</p>
        ) : !value?._id ? (
          <p>Start writing to check for publishing errors.</p>
        ) : !status || (status.isValidating && !issues.size) ? (
          <p>Checking the article…</p>
        ) : issues.size === 0 ? (
          <p>No errors reported. Review your article before publishing.</p>
        ) : (
          <ul>
            {Array.from(issues, ([name, { path, message }]) => {
              const field = schemaType.fields.find((field) => field.name === name);
              return (
                <li key={name}>
                  {field ? (
                    <button type="button" onClick={() => onPathFocus(path)}>
                      <strong>{field.type.title ?? name}</strong> · {message}
                    </button>
                  ) : (
                    message
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </details>
    </div>
  );
}
