"use client";

import typewriter from "@/app/share/art/typewriter.png";
import face from "@/components/portfolio/art/face.png";
import { cardLayout } from "@/components/portfolio/share-card";
import { profile } from "@/content/profile";
import { previewImageUrl } from "./image-url";
import type { Article } from "./sanity.types";
import { sharingDetails } from "./sharing";
import styles from "./sharing.module.css";

export default function SharingPane({
  article,
  host,
}: {
  article: Partial<Article>;
  host: string;
}) {
  const { title, searchTitle, description, image, source, label, path } =
    sharingDetails(article);
  const url = previewImageUrl(image);
  const headline = title || "Untitled article";
  const excerpt = description || "Add a summary or search description to preview it here.";
  return (
    <section className={styles.pane} tabIndex={0} aria-label="Search and social previews">
      <div>
        <h2>Search result</h2>
        <div className={styles.search}>
          <strong>{profile.name}</strong>
          <small>
            {host}
            {path ?? "/writing/…"}
          </small>
          <h3>{searchTitle || headline}</h3>
          <p>{excerpt}</p>
        </div>
        <dl>
          <div>
            <dt>Page title</dt>
            <dd>{searchTitle ? `${searchTitle.length} characters` : "Add a title"}</dd>
          </div>
          <div>
            <dt>Description</dt>
            <dd>{description ? `${description.length} characters` : "Add a summary"}</dd>
          </div>
        </dl>
        {!path && <p>Set a valid slug in Details to complete the address.</p>}
        {((searchTitle?.length ?? 0) > 60 || (description?.length ?? 0) > 160) && (
          <p>Search results may cut off longer text. Put the most useful words first.</p>
        )}
        <h2>Social card</h2>
        <div className={styles.social}>
          {image ? (
            url ? (
              <div
                className={styles.photo}
                role="img"
                aria-label={image.alt || source}
                style={{ backgroundImage: `url("${url}")` }}
              />
            ) : (
              <p>Image preview unavailable.</p>
            )
          ) : (
            <svg viewBox="0 0 1200 630" role="img" aria-label={headline}>
              <foreignObject width="1200" height="630">
                {cardLayout(
                  { title: headline, label, motif: "writing" },
                  face.src,
                  typewriter.src,
                  { roman: "var(--font-display)", mono: "var(--font-mono)" },
                )}
              </foreignObject>
            </svg>
          )}
          <div>
            <small>{host}</small>
            <h3>{headline}</h3>
            <p>{excerpt}</p>
          </div>
        </div>
        <dl>
          <div>
            <dt>Image source</dt>
            <dd>{source}</dd>
          </div>
          {image && (
            <div>
              <dt>Alternative text</dt>
              <dd>{image.alt?.trim() || "Add alternative text"}</dd>
            </div>
          )}
        </dl>
        <p>
          Change the title, description or image in Write under Links and SEO. Each platform
          may display them differently.
        </p>
      </div>
    </section>
  );
}
