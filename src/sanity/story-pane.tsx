"use client";

import styles from "@/components/about/about.module.css";
import { StoryRow } from "@/components/about/story";
import { PreviewFrame, type Version } from "./preview-frame";
import type { Story } from "./sanity.types";

// Placeholders keep an unfinished story in the shape it will have on the page.
export default function StoryPane({
  story,
  version,
}: {
  story: Partial<Story>;
  version: Version;
}) {
  return (
    <PreviewFrame version={version} label="Story preview">
      <div className={styles.preview}>
        <StoryRow
          preview
          story={{
            year: story.year ?? new Date().getFullYear(),
            thread: story.thread ?? "building",
            title: story.title?.trim() || "Untitled story",
            text: story.text?.trim() || "Your story appears here as you write.",
            image: story.image,
            caseStudy: story.caseStudy,
          }}
        />
      </div>
    </PreviewFrame>
  );
}
