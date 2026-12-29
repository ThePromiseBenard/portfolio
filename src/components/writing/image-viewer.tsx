"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Image } from "next-sanity/image";
import { dataset, projectId } from "@/sanity/project";
import type { ArticleImage } from "@/sanity/sanity.types";
import styles from "./reader.module.css";

// Sanity records the original size in the asset ID. Account for the editor's crop.
function aspectRatio({ asset, crop }: ArticleImage) {
  const [, width, height] = /-(\d+)x(\d+)-/.exec(asset._ref) ?? [];
  if (!width || !height) return;
  const { left = 0, right = 0, top = 0, bottom = 0 } = crop ?? {};
  return (Number(width) * (1 - left - right)) / (Number(height) * (1 - top - bottom));
}

export function ImageViewer({ image, cover }: { image: ArticleImage; cover: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"closed" | "fit" | "zoom">("closed");
  const retry = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<"ready" | "failed" | "retrying">("ready");
  const [attempt, setAttempt] = useState(0);
  const [restoreFocus, setRestoreFocus] = useState(false);
  const zoomed = mode === "zoom";
  useEffect(() => {
    const area = frame.current;
    if (!area || !zoomed) return;
    area.focus({ preventScroll: true });
    area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
    area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
  }, [zoomed]);
  const props = { src: image, projectId, dataset };
  const ratio = { "--ratio": aspectRatio(image) } as CSSProperties;
  const sizes =
    "(max-width: 370px) calc(100vw - 40px), (max-width: 732px) calc(100vw - 48px), 684px";

  if (status !== "ready") {
    const retrying = status === "retrying";
    return (
      <div className={styles.missing} style={ratio}>
        <svg
          aria-hidden="true"
          viewBox="0 0 40 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 3H4a3 3 0 0 0-3 3v20a3 3 0 0 0 3 3h26M15 3h21a3 3 0 0 1 3 3v20a3 3 0 0 1-1 2M1 23l9-8 13 14M22 18l5-4 12 10M7 1l27 30" />
        </svg>
        {image.alt && <p className={styles.description}>{image.alt}</p>}
        <p role="status">
          {retrying
            ? "Loading the image…"
            : attempt
              ? "The image still didn’t load. Check your connection."
              : "This image didn’t load."}
        </p>
        <button
          ref={retry}
          type="button"
          aria-disabled={retrying}
          onClick={() => {
            if (retrying) return;
            setAttempt(attempt + 1);
            setStatus("retrying");
          }}
        >
          Try again
        </button>
        {retrying && (
          <Image
            {...props}
            key={attempt}
            alt=""
            sizes={sizes}
            loading="eager"
            onLoad={() => {
              // Keep keyboard readers on the image when the retry button goes away.
              setRestoreFocus(document.activeElement === retry.current);
              setStatus("ready");
            }}
            onError={() => setStatus("failed")}
          />
        )}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className={styles.enlarge}
        style={ratio}
        autoFocus={restoreFocus}
        aria-haspopup="dialog"
        aria-label={`Enlarge image · ${image.alt || "Article image"}`}
        onClick={() => {
          dialog.current?.showModal();
          setMode("fit");
        }}
      >
        <Image
          {...props}
          alt={image.alt ?? ""}
          // An error can happen before React attaches its handler.
          ref={(node) => {
            if (node?.complete && node.currentSrc && !node.naturalWidth) setStatus("failed");
          }}
          onError={() => setStatus("failed")}
          sizes={sizes}
          loading={cover ? "eager" : "lazy"}
        />
      </button>
      <dialog
        ref={dialog}
        aria-label={image.alt || "Article image"}
        className={styles.viewer}
        onClose={() => setMode("closed")}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <form method="dialog">
          <button type="button" onClick={() => setMode(zoomed ? "fit" : "zoom")}>
            {zoomed ? "Fit image" : "Zoom in"}
          </button>
          <button type="submit" aria-label="Close image">
            Close
          </button>
        </form>
        {mode !== "closed" && (
          <div
            ref={frame}
            className={styles.imageFrame}
            tabIndex={zoomed ? 0 : undefined}
            role={zoomed ? "region" : undefined}
            aria-label={zoomed ? "Zoomed image" : undefined}
            data-zoomed={zoomed}
          >
            <Image
              {...props}
              alt={image.alt ?? ""}
              loading="eager"
              sizes={
                zoomed
                  ? "(max-width: 1500px) 192vw, 2880px"
                  : "(max-width: 1500px) 96vw, 1440px"
              }
            />
          </div>
        )}
        {image.caption && mode !== "closed" && <p>{image.caption}</p>}
      </dialog>
    </>
  );
}
