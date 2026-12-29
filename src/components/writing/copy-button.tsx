"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./reader.module.css";

export function CopyButton({ text, kind }: { text: string; kind: "code" | "link" }) {
  const [feedback, setFeedback] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const manual = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!feedback) return;
    if (feedback === "Select link") {
      manual.current?.select();
      return;
    }
    const timer = window.setTimeout(() => setFeedback(""), 2000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback("Copied");
    } catch {
      if (kind === "link") {
        setFeedback("Select link");
        return;
      }
      const code = button.current?.closest("figure")?.querySelector("pre code");
      const selection = window.getSelection();
      if (code && selection) {
        selection.selectAllChildren(code);
        setFeedback("Code selected");
      } else setFeedback("Copy failed");
    }
  }

  const label = kind === "link" ? "Copy link" : "Copy code";
  return (
    <>
      <button
        type="button"
        ref={button}
        aria-live="polite"
        onClick={copy}
        className={styles.copy}
      >
        <span className={styles.copyLabel} data-label={label}>
          {feedback || label}
        </span>
      </button>
      {feedback === "Select link" && (
        <input
          ref={manual}
          readOnly
          aria-label="Article link"
          value={text}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={() => setFeedback("")}
          onKeyDown={(event) => {
            if (event.key === "Escape") button.current?.focus();
          }}
        />
      )}
    </>
  );
}

export function ShareArticle({ title, url }: { title: string; url: string }) {
  const email = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;
  return (
    <div className={styles.sharing}>
      <CopyButton text={url} kind="link" />
      <a
        href={email}
        onClick={async (event) => {
          if (
            !navigator.share ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          event.preventDefault();
          try {
            await navigator.share({ title, url });
          } catch (error) {
            if (!(error instanceof Error && error.name === "AbortError"))
              window.location.href = email;
          }
        }}
      >
        Share
      </a>
    </div>
  );
}
