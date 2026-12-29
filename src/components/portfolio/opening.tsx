import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { letterLines, signal, type Section } from "./engraving";
import art from "./opening-art.module.css";
import styles from "./sections.module.css";

type Illustrated = Exclude<Section, "about">;

function OpeningArt({ section }: { section: Illustrated }) {
  return (
    <div aria-hidden="true" className={`${art.object} ${art[section]}`}>
      {section === "work" ? (
        <div className={art.screen}>
          <svg
            viewBox="-660 0 1320 320"
            preserveAspectRatio="none"
            stroke="currentColor"
            fill="none"
            strokeWidth="3.5"
          >
            {signal(-660)}
          </svg>
        </div>
      ) : (
        <div className={art.letter}>
          {letterLines.map((line) => (
            <span key={line} style={{ animationTimingFunction: `steps(${line.length})` }}>
              {line}
            </span>
          ))}
          <em>{profile.alias}</em>
        </div>
      )}
    </div>
  );
}

export function Opening({
  section,
  label,
  title,
  children,
}: {
  section: Illustrated;
  label: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <header className={styles.opening}>
      <p className={styles.label}>{label}</p>
      <h1>{title}</h1>
      <p className={styles.intro}>{children}</p>
      <OpeningArt section={section} />
    </header>
  );
}
