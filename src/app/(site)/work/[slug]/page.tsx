import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import shared from "@/components/portfolio/sections.module.css";
import styles from "@/components/writing/reader.module.css";
import { StructuredData } from "@/components/portfolio/structured-data";
import { studyMetadata, person } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { caseStudies } from "@/content/career";

type Props = PageProps<"/work/[slug]">;

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

async function getStudy({ params }: Props) {
  const { slug } = await params;
  const study = caseStudies.find((project) => project.slug === slug);
  if (!study) notFound();
  return study;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return studyMetadata(await getStudy(props));
}

export default async function CaseStudy(props: Props) {
  const { slug, title, name, dates, role, summary, sections } = await getStudy(props);
  return (
    <div className={styles.viewport}>
      <StructuredData
        data={{
          "@type": "CreativeWork",
          name: title,
          author: person,
          url: siteUrl(`/work/${slug}`),
          description: summary,
        }}
      />
      <article className={styles.reader}>
        <header>
          <Link href="/work" className={shared.link}>
            All work
          </Link>
          <h1>{title}</h1>
          <div className={styles.byline}>
            <span>{name}</span>
            <span>
              {role} · {dates}
            </span>
          </div>
          <p className={styles.lead}>{summary}</p>
        </header>
        <div className={styles.body}>
          {sections.map(({ heading, text }) => (
            <Fragment key={heading}>
              <h2>{heading}</h2>
              <p>{text}</p>
            </Fragment>
          ))}
        </div>
        <footer className={styles.end}>
          <Link className={shared.link} href="/cv">
            See my CV
          </Link>
        </footer>
      </article>
    </div>
  );
}
