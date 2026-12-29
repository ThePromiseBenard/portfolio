import Image from "next/image";
import Link from "next/link";
import styles from "@/components/about/about.module.css";
import { Stories, type Story } from "@/components/about/story";
import { Strands } from "@/components/about/strands";
import shared from "@/components/portfolio/sections.module.css";
import { StructuredData } from "@/components/portfolio/structured-data";
import engineer from "@/components/portrait/engineer.webp";
import { milestones } from "@/content/career";
import { profile } from "@/content/profile";
import { pageMetadata, person } from "@/lib/metadata";
import { reportFailure } from "@/lib/monitoring";
import { siteUrl } from "@/lib/site";
import { getStories } from "@/sanity/published";

export const metadata = pageMetadata("/about");

const backup: Story[] = milestones.map(({ year, title, thread, story, project }) => ({
  year: Number(year),
  thread,
  title,
  text: story,
  caseStudy: project,
}));

async function stories() {
  const published = await getStories().catch((error) => {
    reportFailure("/about", "sanity", error);
    return [];
  });
  return published.length ? published : backup;
}

export default async function About() {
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
        <Stories stories={await stories()} />
        <div className={styles.end}>
          <Strands joinedBelow />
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
