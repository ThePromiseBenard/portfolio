import Link from "next/link";
import { caseStudies } from "@/content/career";
import { profile } from "@/content/profile";
import styles from "./sections.module.css";

type SelectionProps = {
  heading: string;
  href: "/work" | "/writing";
  action: string;
  items: { href: `/work/${string}` | `/writing/${string}`; label: string; title: string }[];
};

export function Selection({ heading, href, action, items }: SelectionProps) {
  return (
    <section className={styles.band} aria-label={heading}>
      <div className={styles.caption}>
        <h2>{heading}</h2>
        <Link href={href} className={styles.link}>
          {action}
        </Link>
      </div>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>
              <span className={styles.label}>{item.label}</span>
              <span>{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SelectedWork() {
  return (
    <Selection
      heading="Selected work"
      action="All projects"
      href="/work"
      items={caseStudies.slice(0, 3).map(({ slug, name, dates, title }) => ({
        href: `/work/${slug}`,
        label: `${name} · ${dates}`,
        title,
      }))}
    />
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
