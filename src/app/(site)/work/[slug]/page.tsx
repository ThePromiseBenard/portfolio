import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import shared from "@/components/portfolio/sections.module.css";
import { StructuredData } from "@/components/portfolio/structured-data";
import { studyMetadata, person } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { caseStudies } from "@/content/career";
import { StudyDiagram } from "./diagram";
import styles from "./study.module.css";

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
  const study = await getStudy(props);
  const { slug, title, headline, name, dates, summary, role, tools, sections } = study;
  const next = caseStudies[(caseStudies.indexOf(study) + 1) % caseStudies.length];

  return (
    <article className={styles.study}>
      <StructuredData
        data={{
          "@type": "CreativeWork",
          name: title,
          author: person,
          url: siteUrl(`/work/${slug}`),
          description: summary,
        }}
      />
      <header className={styles.opening}>
        <div>
          <p className={shared.label}>
            {name} · {dates}
          </p>
          <h1>
            {headline[0]} <em>{headline[1]}</em>
          </h1>
          <p className={styles.summary}>{summary}</p>
        </div>
        <StudyDiagram project={slug} />
      </header>
      <div className={styles.story}>
        <div className={styles.details}>
          <dl>
            <dt className={shared.label}>My role</dt>
            <dd>{role}</dd>
            <dt className={shared.label}>Tools</dt>
            <dd>{tools}</dd>
          </dl>
          <Link className={shared.link} href="/cv">
            See my CV
          </Link>
        </div>
        <div className={styles.prose}>
          {sections.map(({ heading, paragraphs }) => (
            <section key={heading}>
              <h2>{heading}</h2>
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
      <nav className={styles.more} aria-label="Case studies">
        <Link href="/work" className={shared.link}>
          All work
        </Link>
        {next && next !== study && (
          <Link href={`/work/${next.slug}`} className={styles.next}>
            <span className={shared.label}>Next case study</span>
            {next.name}
          </Link>
        )}
      </nav>
    </article>
  );
}
