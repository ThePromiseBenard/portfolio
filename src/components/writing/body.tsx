import { PortableText, type InferStrictComponents } from "next-sanity";
import { Image } from "next-sanity/image";
import { renderFormula } from "@/lib/formula";
import { youtubeVideoId } from "@/lib/youtube";
import { dataset, projectId } from "@/sanity/project";
import type { ARTICLE_QUERY_RESULT, ArticleImage } from "@/sanity/sanity.types";
import { CodeBlock } from "./code-block";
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
      <Image
        src={image}
        projectId={projectId}
        dataset={dataset}
        alt={image.alt}
        sizes="(max-width: 370px) calc(100vw - 40px), (max-width: 732px) calc(100vw - 48px), 684px"
        loading={cover ? "eager" : "lazy"}
      />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

type Body = NonNullable<ARTICLE_QUERY_RESULT>["body"];

const components = {
  types: {
    articleImage: ({ value }) => <ArticleFigure image={value} />,
    equation: ({ value, isInline }) => {
      const formula = renderFormula(value.latex, !isInline) ?? <code>{value.latex}</code>;
      return isInline ? (
        <span className={styles.inlineMath}>{formula}</span>
      ) : (
        <div className={styles.equation}>{formula}</div>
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
          title={value.title}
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
      return <a href={url}>{children}</a>;
    },
  },
} satisfies InferStrictComponents<Body>;

export function ArticleBody({ body }: { body: Body }) {
  return (
    <div className={styles.body}>
      <PortableText value={body} components={components} />
    </div>
  );
}
