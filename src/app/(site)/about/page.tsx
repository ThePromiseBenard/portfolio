import { StructuredData } from "@/components/portfolio/structured-data";
import { pages, siteUrl } from "@/lib/site";
import { pageMetadata, person } from "@/lib/metadata";
import Link from "next/link";
import { Opening } from "@/components/portfolio/opening";
import { SelectedWork } from "@/components/portfolio/sections";
import shared from "@/components/portfolio/sections.module.css";
import { milestones } from "@/content/career";
import { profile } from "@/content/profile";
import { Timeline } from "./timeline";
import styles from "./about.module.css";

export const metadata = pageMetadata("/about");

export default function About() {
  return (
    <>
      <StructuredData
        data={{ "@type": "ProfilePage", url: siteUrl("/about"), mainEntity: person }}
      />
      <Opening
        section="about"
        label={`About · ${profile.name}`}
        title={
          <>
            Where it <em>started.</em>
          </>
        }
      >
        {pages["/about"].description} Pick a year to read the story.
      </Opening>
      <Timeline years={milestones.map(({ year, title }) => ({ year, title }))}>
        {milestones.map(({ year, title, story, project }) => (
          <article key={year} className={styles.event} id={`year-${year}`} tabIndex={-1}>
            <time dateTime={year}>{year}</time>
            <div>
              <h2>{title}</h2>
              <p>{story}</p>
              {project && (
                <Link href={`/work/${project}`} className={shared.link}>
                  Read case study
                </Link>
              )}
            </div>
          </article>
        ))}
      </Timeline>
      <SelectedWork />
    </>
  );
}
