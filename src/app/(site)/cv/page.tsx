import type { Metadata } from "next";
import Link from "next/link";
import shared from "@/components/portfolio/sections.module.css";
import { community, education, experience, tools } from "@/content/career";
import { profile } from "@/content/profile";
import { PrintButton } from "./print-button";
import styles from "./cv.module.css";

export const metadata: Metadata = {
  title: "CV",
  description:
    "Promise Benard Augustine’s experience in software engineering, education and community work.",
};

export default function CV() {
  return (
    <article className={styles.cv}>
      <header>
        <div className={styles.top}>
          <p className={shared.label}>Curriculum vitae</p>
          <PrintButton />
        </div>
        <h1>
          {profile.name} <em>{profile.surname}</em>
        </h1>
        <div className={styles.details}>
          <p>
            {profile.title} · {profile.location}
          </p>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
      </header>
      <h2>Experience</h2>
      {experience.map((item) => (
        <section key={item.name} className={styles.position}>
          <h3>
            {"slug" in item ? <Link href={`/work/${item.slug}`}>{item.name}</Link> : item.name}
          </h3>
          <p className={styles.role}>
            {item.role} · {item.dates}
          </p>
          <p>{item.contribution}</p>
        </section>
      ))}
      <section>
        <h2>Education</h2>
        <p>
          {education.degree}, {education.school}, {education.start}–{education.end}.
        </p>
      </section>
      <section>
        <h2>Tools</h2>
        <p>{tools}</p>
      </section>
      <section>
        <h2>Community</h2>
        <p>{community}</p>
      </section>
    </article>
  );
}
