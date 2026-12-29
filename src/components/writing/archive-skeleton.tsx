import shared from "@/components/portfolio/sections.module.css";
import { Bar, Lines, LoadingStatus } from "@/components/skeleton";
import { essaysPerPage } from "@/lib/pagination";
import styles from "./writing.module.css";

const topics = [28, 92, 124, 98, 62, 72] as const;
const titles = [72, 88, 64, 81, 58, 76, 69, 84] as const;

export function ArchiveSkeleton() {
  return (
    <section className={styles.archive} aria-label="Essays" aria-busy="true">
      <LoadingStatus>Loading essays…</LoadingStatus>
      <div className={styles.topics} aria-hidden="true">
        {topics.map((width) => (
          <span key={width}>
            <Bar width={`${width}px`} />
          </span>
        ))}
      </div>
      {Array.from({ length: essaysPerPage }, (_, index) => (
        <article key={index} className={shared.entry} aria-hidden="true">
          <div className={shared.side}>
            <span className={shared.label}>
              <Bar width="96px" />
            </span>
            <span>
              <Bar width="124px" />
            </span>
          </div>
          <div>
            <h2>
              <Lines widths={[`${titles[index % titles.length]!}%`, "46%"]} wide={1} />
            </h2>
            <p>
              <Lines widths={["98%", "71%", "88%"]} wide={2} />
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}
