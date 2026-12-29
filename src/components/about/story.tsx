import Link from "next/link";
import type { CSSProperties } from "react";
import shared from "@/components/portfolio/sections.module.css";
import { aspectRatio } from "@/components/writing/aspect-ratio";
import { ImageViewer } from "@/components/writing/image-viewer";
import { projects, type ProjectSlug } from "@/content/projects";
import { threadName, type Thread } from "@/content/threads";
import type { ArticleImage } from "@/sanity/sanity.types";
import { Strands } from "./strands";
import styles from "./about.module.css";

export type Story = {
  year: number;
  thread: Thread;
  title: string;
  text: string;
  image?: ArticleImage | null;
  caseStudy?: ProjectSlug | null;
};

export function StoryRow({
  story: { year, thread, title, text, image, caseStudy },
  id,
  joinedAbove,
  joinedBelow,
  preview = false,
}: {
  story: Story;
  id?: string;
  joinedAbove?: boolean;
  joinedBelow?: boolean;
  /** In Studio, links open outside the editor. */
  preview?: boolean;
}) {
  const project = projects.find(({ slug }) => slug === caseStudy);
  return (
    <article id={id} tabIndex={-1} className={styles.row} data-thread={thread}>
      <Strands thread={thread} joinedAbove={joinedAbove} joinedBelow={joinedBelow} />
      <div className={styles.story}>
        <p className={styles.meta}>
          <time dateTime={String(year)}>{year}</time>
          <span>{threadName(thread)}</span>
        </p>
        <h2>{title}</h2>
        <p>{text}</p>
        {project && (
          <Link
            href={`/work/${project.slug}`}
            className={shared.link}
            target={preview ? "_blank" : undefined}
          >
            Read case study
          </Link>
        )}
      </div>
      {image?.asset?._ref && (
        <figure
          className={styles.picture}
          style={{ "--ratio": aspectRatio(image) } as CSSProperties}
        >
          <ImageViewer
            image={image}
            cover={false}
            sizes="(max-width: 790px) calc(100vw - 134px), 390px"
          />
          {image.caption && <figcaption>{image.caption}</figcaption>}
        </figure>
      )}
    </article>
  );
}

export function Stories({ stories }: { stories: Story[] }) {
  // The threads share a line wherever two physics stories meet, and at the very start.
  const joined = (index: number) =>
    index === 0 ||
    (stories[index - 1]?.thread === "physics" && stories[index]?.thread === "physics");
  return stories.map((story, index) => {
    const earlier = stories.slice(0, index).filter(({ year }) => year === story.year).length;
    const id = `year-${story.year}${earlier ? `-${earlier + 1}` : ""}`;
    return (
      <StoryRow
        key={id}
        id={id}
        story={story}
        joinedAbove={joined(index)}
        joinedBelow={joined(index + 1)}
      />
    );
  });
}
