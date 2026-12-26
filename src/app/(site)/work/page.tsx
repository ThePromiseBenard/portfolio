import type { Metadata } from "next";
import Link from "next/link";
import { Opening } from "@/components/portfolio/opening";
import shared from "@/components/portfolio/sections.module.css";
import { caseStudies } from "@/content/career";
import styles from "./work.module.css";

const description =
  "Four projects in payments, wellness, public services and AI. I worked on the interfaces, the APIs behind them and the tools we used to ship them.";

export const metadata: Metadata = { title: "Work", description };

export default function Work() {
  return (
    <>
      <Opening
        section="work"
        label="Work · 2022–25"
        title={
          <>
            Selected <em>work.</em>
          </>
        }
      >
        {description}
      </Opening>
      <div className={styles.index}>
        {caseStudies.map(({ slug, name, dates, title, summary }) => (
          <article key={slug} className={shared.entry}>
            <div className={shared.side}>
              <span className={shared.label}>{name}</span>
              <span>{dates}</span>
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
