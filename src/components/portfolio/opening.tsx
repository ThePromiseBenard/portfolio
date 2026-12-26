import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { letterLines, orbitDrawing, signal, type Section } from "./engraving";
import art from "./opening-art.module.css";
import styles from "./sections.module.css";

function OpeningArt({ section }: { section: Section }) {
  if (section === "about") {
    return (
      <svg
        className={art.orbit}
        aria-hidden="true"
        viewBox="-105 -105 210 210"
        stroke="currentColor"
        fill="none"
        strokeWidth="0.56"
      >
        {orbitDrawing()}
      </svg>
    );
  }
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
  section: Section;
  label: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <header className={styles.opening} data-section={section}>
      <p className={styles.label}>{label}</p>
      <h1>{title}</h1>
      <p className={styles.intro}>{children}</p>
      <OpeningArt section={section} />
    </header>
  );
}
