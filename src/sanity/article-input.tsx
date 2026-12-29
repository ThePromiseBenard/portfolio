import { useEffect, useState } from "react";
import { setIfMissing, useDocumentStore, type ObjectInputProps } from "sanity";
import { articleTools, coverFromImage } from "./article-tools";
import { previewImageUrl } from "./image-url";
import { validateBody } from "./validation";
import { readingStats } from "../lib/reading";
import type { Article } from "./sanity.types";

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

function ArticleStatus({ value, schemaType, onPathFocus, onChange, readOnly }: Input) {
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
      onChange={readOnly ? undefined : onChange}
    />
  );
}

type StatsProps = Pick<Input, "value" | "schemaType" | "onPathFocus"> & {
  status: Validation | "error" | null;
  onChange?: Input["onChange"];
};

export function WritingStats({
  value,
  status,
  schemaType,
  onPathFocus,
  onChange,
}: StatsProps) {
  const [panel, setPanel] = useState("");
  const { words, minutes } = readingStats(value?.body);
  const { outline, images } = articleTools(value);
  const issues = new Map<string, Input["validation"]>();
  if (status && status !== "error") {
    for (const marker of status.validation) {
      if (marker.level !== "error") continue;
      const field = String(marker.path[0] ?? "");
      const found = issues.get(field) ?? [];
      // Sanity reports a missing slug twice: once on the field and once on its value.
      const repeated = found.some(
        ({ path, message }) =>
          message === marker.message &&
          path.every((part, index) => part === (marker.path[index] ?? part)),
      );
      if (!repeated) issues.set(field, [...found, marker]);
    }
  }
  const checked = value?._id && status && status !== "error" && !status.isValidating;
  const readiness = !checked
    ? "Before publishing"
    : issues.size
      ? `${issues.size} left before publishing`
      : "Ready to publish";
  return (
    <div data-writing-stats>
      <div data-toolbar>
        <span>
          {words.toLocaleString("en")} {words === 1 ? "word" : "words"}
          {minutes > 0 && <> · {minutes} min read</>}
        </span>
        {(
          [
            ["outline", `Outline (${outline.length})`],
            ["images", `Images (${images.length})`],
            ["check", readiness],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-expanded={panel === key}
            data-ready={key === "check" && checked ? !issues.size : undefined}
            onClick={() => setPanel(panel === key ? "" : key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div data-panel hidden={panel !== "check"}>
        <PublishingChecklist
          status={status}
          value={value}
          schemaType={schemaType}
          issues={issues}
          onPathFocus={onPathFocus}
        />
      </div>
      <div data-panel hidden={panel !== "outline"}>
        {!outline.length ? (
          <p>Add a heading, code block, equation, callout or video to jump to it here.</p>
        ) : (
          <ul>
            {outline.map(({ label, path, text }) => (
              <li key={JSON.stringify(path)}>
                <button type="button" onClick={() => onPathFocus(path)}>
                  <strong>{label}</strong>
                  <span>{text}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div data-panel hidden={panel !== "images"}>
        <p>
          Upload an image or select an existing asset. Each use needs its own alternative text.
        </p>
        <ul>
          {images.map(({ label, image, path }) => {
            const thumb = previewImageUrl(image, 112, 84);
            return (
              <li key={label} data-picture>
                <button
                  type="button"
                  onClick={() => onPathFocus(image.asset?._ref ? [...path, "alt"] : path)}
                >
                  {thumb && (
                    <span
                      aria-hidden="true"
                      data-thumb
                      style={{ backgroundImage: `url("${thumb}")` }}
                    />
                  )}
                  <span>
                    <strong>{label}</strong> ·{" "}
                    {image.asset?._ref
                      ? image.alt?.trim() || "Add alternative text"
                      : "Choose an image"}
                    {image.caption && <small>{image.caption}</small>}
                  </span>
                </button>
                {onChange && !value?.cover && image.asset?._ref && image.alt?.trim() && (
                  <button
                    type="button"
                    aria-label={`Use ${label} as cover`}
                    onClick={() => {
                      onChange(setIfMissing(coverFromImage(image), ["cover"]));
                      onPathFocus(["cover"]);
                    }}
                  >
                    Use as cover
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <div data-shortcuts>
          <button type="button" onClick={() => onPathFocus(["cover"])}>
            {value?.cover ? "Edit cover" : "Add cover"}
          </button>
          <button type="button" onClick={() => onPathFocus(["seo", "image"])}>
            {value?.seo?.image ? "Edit sharing image" : "Add sharing image"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PublishingChecklist({
  value,
  status,
  schemaType,
  issues,
  onPathFocus,
}: StatsProps & { issues: Map<string, Input["validation"]> }) {
  const checks = [
    ["title", "Title", value?.title?.trim()],
    ["body", "Body", value?.body?.length && validateBody(value.body) === true],
    ["summary", "Summary", value?.summary?.trim()],
    ["category", "Category", value?.category],
    ["slug", "Article URL", value?.slug?.current],
    ["publishedAt", "Publication date", value?.publishedAt],
  ] as const;
  const checked = value?._id && status && status !== "error" && !status.isValidating;
  return (
    <>
      {status === "error" ? (
        <p>Couldn’t check this article. Reopen the editor to try again.</p>
      ) : !value?._id ? (
        <p>Start writing to check for publishing errors.</p>
      ) : !checked ? (
        <p>Checking the article…</p>
      ) : (
        !issues.size && (
          <p>
            {checks.every(([, , present]) => present)
              ? "No errors reported. Check how the article reads and shares before publishing."
              : "Complete the missing fields before publishing."}
          </p>
        )
      )}
      <ul data-checks aria-label="Required fields and validation errors">
        {checked &&
          Array.from(issues, ([name, markers]) => {
            const field = schemaType.fields.find((field) => field.name === name);
            const title =
              checks.find(([key]) => key === name)?.[1] ?? field?.type.title ?? "Article";
            return (
              <li key={name}>
                {markers.map(({ path, message }, index) => {
                  const block =
                    path[0] === "body" && typeof path[1] === "object" ? path[1] : null;
                  const number =
                    block && "_key" in block
                      ? value.body?.findIndex((item) => item._key === block._key)
                      : undefined;
                  const part = path.at(-1);
                  return field ? (
                    <button key={index} type="button" onClick={() => onPathFocus(path)}>
                      <strong>
                        {title}
                        {number != null && number >= 0 && ` · Block ${number + 1}`}
                        {part === "alt" && " · Alternative text"}
                        {part === "asset" && " · Image file"}
                      </strong>
                      <span>{message}</span>
                    </button>
                  ) : (
                    <p key={index}>{message}</p>
                  );
                })}
              </li>
            );
          })}
        {checks.map(([name, label, present]) => {
          if (checked && issues.has(name)) return null;
          const state = present ? "Entered" : "Missing";
          return (
            <li key={name}>
              <button type="button" onClick={() => onPathFocus([name])}>
                {label}
                <span data-state={state}>{state}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div data-shortcuts>
        <button type="button" onClick={() => onPathFocus(["seo", "title"])}>
          Search and sharing
        </button>
      </div>
    </>
  );
}
