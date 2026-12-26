import type { Metadata } from "next";
import Link from "next/link";
import { Opening } from "@/components/portfolio/opening";
import { SelectedWork } from "@/components/portfolio/sections";
import shared from "@/components/portfolio/sections.module.css";
import { milestones } from "@/content/career";
import { profile } from "@/content/profile";
import { Timeline } from "./timeline";
import styles from "./about.module.css";

const description =
  "I started in physics, learned to build websites and found myself teaching along the way.";

export const metadata: Metadata = { title: "About", description };

export default function About() {
  return (
    <>
      <Opening
        section="about"
        label={`About · ${profile.name}`}
        title={
          <>
            Where it <em>started.</em>
          </>
        }
      >
        {description} Pick a year to read the story.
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
