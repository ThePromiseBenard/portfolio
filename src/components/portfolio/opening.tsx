import type { ReactNode } from "react";
import styles from "./sections.module.css";

import { engraving, type Section } from "./engraving";

export function Opening({
  section,
  label,
  title,
  children,
}: {
  section: Section;
  label: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <header className={styles.opening}>
      <p className={styles.label}>{label}</p>
      <h1>{title}</h1>
      <p className={styles.intro}>{children}</p>
      <svg
        className={styles.trace}
        aria-hidden="true"
        viewBox="-105 -105 210 210"
        stroke="currentColor"
        fill="none"
        strokeWidth="0.56"
      >
        {engraving(section)}
      </svg>
    </header>
  );
}
