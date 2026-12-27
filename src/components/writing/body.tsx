import type { ComponentType } from "react";
import { PortableText, type InferStrictComponents } from "next-sanity";
import { DisplayEquation } from "./display-equation";
import { ImageViewer } from "./image-viewer";
import type { Section } from "./contents";
import { renderFormula } from "@/lib/formula";
import { youtubeVideoId } from "@/lib/youtube";
import type { ARTICLE_QUERY_RESULT, ArticleImage, Code } from "@/sanity/sanity.types";
import styles from "./reader.module.css";

export function ArticleFigure({
  image,
  cover = false,
}: {
  image: ArticleImage;
  cover?: boolean;
}) {
  if (!image.asset?._ref) return null;
  return (
    <figure className={styles.image}>
      <ImageViewer image={image} cover={cover} />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

type Body = NonNullable<ARTICLE_QUERY_RESULT>["body"];

// Block keys keep shared links stable even if a heading is renamed or repeated.
function sectionId(key: string) {
  return `section-${key}`;
}

export function articleSections(body: Body = []): Section[] {
  const sections: Section[] = [];
  for (const block of body) {
    if (block._type !== "block" || (block.style !== "h2" && block.style !== "h3")) continue;
    const title = block.children
      ?.map((child) => (child._type === "span" ? child.text : child.latex))
      .join("")
      .trim();
    if (title)
      sections.push({ id: sectionId(block._key), title, nested: block.style === "h3" });
  }
  return sections;
}

export function articleComponents(CodeBlock: ComponentType<{ block: Code }>, preview = false) {
  return {
    block: {
      h2: ({ value, children }) => (
        <h2 tabIndex={-1} id={sectionId(value._key)}>
          {children}
        </h2>
      ),
      h3: ({ value, children }) => (
        <h3 tabIndex={-1} id={sectionId(value._key)}>
          {children}
        </h3>
      ),
    },
    types: {
      articleImage: ({ value }) => <ArticleFigure image={value} />,
      equation: ({ value, isInline }) => {
        if (!value.latex) return null;
        const formula = renderFormula(value.latex, !isInline) ?? <code>{value.latex}</code>;
        return isInline ? (
          <span className={styles.inlineMath}>{formula}</span>
        ) : (
          <DisplayEquation>{formula}</DisplayEquation>
        );
      },
      callout: ({ value }) => (
        <aside className={styles.callout}>
          <strong>{value.kind}</strong>
          <p>{value.text}</p>
        </aside>
      ),
      code: ({ value }) => <CodeBlock block={value} />,
      youtube: ({ value }) => {
        const id = youtubeVideoId(value.url);
        if (!id) return null;
        return (
          <iframe
            className={styles.video}
            title={value.title || "YouTube video"}
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
          />
        );
      },
    },
    marks: {
      link: ({ value, children }) => {
        const url = value?.href;
        if (
          !url ||
          !URL.canParse(url) ||
          !["https:", "http:", "mailto:"].includes(new URL(url).protocol)
        )
          return <>{children}</>;
        return (
          <a
            href={url}
            target={preview ? "_blank" : undefined}
            rel={preview ? "noopener noreferrer" : undefined}
          >
            {children}
          </a>
        );
      },
    },
  } satisfies InferStrictComponents<Body>;
}

export type BodyComponents = ReturnType<typeof articleComponents>;

export function ArticleBody({ body, components }: { body: Body; components: BodyComponents }) {
  return (
    <div className={styles.body}>
      <PortableText value={body} components={components} />
    </div>
  );
}
