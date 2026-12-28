import { pages } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { Opening } from "@/components/portfolio/opening";
import shared from "@/components/portfolio/sections.module.css";
import { caseStudies } from "@/content/career";
import styles from "./work.module.css";

export const metadata = pageMetadata("/work");

export default function Work() {
  return (
    <>
      <Opening
        section="work"
        label="Project case studies"
        title={
          <>
            Selected <em>work.</em>
          </>
        }
      >
        {pages["/work"].description}
      </Opening>
      <div className={styles.index}>
        {caseStudies.map(({ slug, name, dates, role, title, summary }) => (
          <article key={slug} className={shared.entry}>
            <div className={shared.side}>
              <span className={shared.label}>{name}</span>
              <span>
                {role} · {dates}
              </span>
            </div>
            <div>
              <h2>
                <Link href={`/work/${slug}`}>{title}</Link>
              </h2>
              <p>{summary}</p>
              <Link
                href={`/work/${slug}`}
                aria-label={`Read case study for ${name}`}
                className={shared.link}
              >
                Read case study
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
