import Image from "next/image";
import Link from "next/link";
import shared from "@/components/portfolio/sections.module.css";
import { StructuredData } from "@/components/portfolio/structured-data";
import engineer from "@/components/portrait/engineer.webp";
import { milestones } from "@/content/career";
import { profile } from "@/content/profile";
import { pageMetadata, person } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { Strands } from "./strands";
import styles from "./about.module.css";

export const metadata = pageMetadata("/about");

const threadNames = { physics: "Physics", teaching: "Teaching", building: "Building" };

export default function About() {
  return (
    <>
      <StructuredData
        data={{ "@type": "ProfilePage", url: siteUrl("/about"), mainEntity: person }}
      />
      <header className={styles.opening}>
        <div>
          <p className={`${shared.label} ${styles.label}`}>About · {profile.name}</p>
          <h1>
            I build things. I also <em>explain them.</em>
          </h1>
          <p className={styles.intro}>{profile.bio}</p>
        </div>
        <div className={styles.photo}>
          <Image
            src={engineer}
            alt="Promise in glasses and a black shirt, resting a hand on their chin."
            sizes="(max-width: 790px) 52vw, 250px"
            loading="eager"
          />
        </div>
      </header>
      <section className={styles.map} aria-label="Career story">
        {milestones.map(({ year, title, thread, story, project }, index) => (
          <article
            key={year}
            id={`year-${year}`}
            tabIndex={-1}
            className={styles.row}
            data-thread={thread}
          >
            <Strands
              thread={thread}
              parts={thread === "physics" && milestones[index + 1]?.thread !== "physics"}
            />
            <div className={styles.story}>
              <p className={styles.meta}>
                <time dateTime={year}>{year}</time>
                <span>{threadNames[thread]}</span>
              </p>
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
        <div className={styles.end}>
          <Strands thread="building" joins />
          <p>I still do both.</p>
          <Link href="/work" className={shared.link}>
            See the work
          </Link>
          <Link href="/writing" className={shared.link}>
            Read the writing
          </Link>
        </div>
      </section>
    </>
  );
}
