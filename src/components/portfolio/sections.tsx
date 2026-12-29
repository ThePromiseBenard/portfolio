import Link from "next/link";
import type { ReactNode } from "react";
import { caseStudies } from "@/content/career";
import { profile } from "@/content/profile";
import { Bar, LoadingStatus } from "@/components/skeleton";
import { EssayLink, type EssaySummary } from "@/components/writing/essay-link";
import { categoryName } from "@/sanity/categories";
import styles from "./sections.module.css";

type SelectionProps = {
  heading: string;
  href: "/work" | "/writing";
  action: string;
  children: ReactNode;
};

function Selection({ heading, href, action, children }: SelectionProps) {
  return (
    <section className={styles.band} aria-label={heading}>
      <div className={styles.caption}>
        <h2>{heading}</h2>
        <Link href={href} className={styles.link}>
          {action}
        </Link>
      </div>
      {children}
    </section>
  );
}

export function SelectedWork() {
  return (
    <Selection heading="Selected work" action="All projects" href="/work">
      <ul className={styles.list}>
        {caseStudies.slice(0, 3).map(({ slug, name, dates, title }) => (
          <li key={slug}>
            <Link href={`/work/${slug}`}>
              <span className={styles.label}>
                {name} · {dates}
              </span>
              <span>{title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Selection>
  );
}

// Without essays yet, hold the space for the three that usually arrive.
export function SelectedWriting({ essays }: { essays?: EssaySummary[] }) {
  return (
    <Selection heading="Writing" action="All essays" href="/writing">
      {essays ? (
        <ul className={styles.list}>
          {essays.map((essay) => (
            <li key={essay._id}>
              <EssayLink essay={essay}>
                <span className={styles.label}>{categoryName(essay.category) ?? "Essay"}</span>
                <span>{essay.title}</span>
              </EssayLink>
            </li>
          ))}
        </ul>
      ) : (
        <div aria-busy="true">
          <LoadingStatus>Loading essays…</LoadingStatus>
          <ul className={styles.list} aria-hidden="true">
            {(["68%", "81%", "57%"] as const).map((width) => (
              <li key={width}>
                <div>
                  <span className={styles.label}>
                    <Bar width="104px" />
                  </span>
                  <span>
                    <Bar width={width} />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Selection>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      tabIndex={-1}
      className={styles.band}
      aria-labelledby="contact-title"
    >
      <h2 id="contact-title">Contact</h2>
      <div className={styles.contact}>
        <h3>What are you working on?</h3>
        <p>Tell me about a project, a role or something you’re learning.</p>
        <a className={styles.email} href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
      </div>
    </section>
  );
}
