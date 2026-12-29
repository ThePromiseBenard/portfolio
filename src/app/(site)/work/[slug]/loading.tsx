import shared from "@/components/portfolio/sections.module.css";
import { Bar, Lines, LoadingStatus } from "@/components/skeleton";
import styles from "./study.module.css";

// Case studies are prerendered, so this shows only when a click beats the prefetch.
export default function LoadingCaseStudy() {
  return (
    <div className={styles.study} aria-busy="true">
      <LoadingStatus>Loading case study…</LoadingStatus>
      <div className={styles.opening} aria-hidden="true">
        <div>
          <p className={shared.label}>
            <Bar width="148px" />
          </p>
          <h1>
            <Lines widths={["78%", "92%"]} />
          </h1>
          <p className={styles.summary}>
            <Lines widths={["97%", "92%", "99%", "64%"]} />
          </p>
        </div>
        <div data-block className={styles.loadingDiagram} />
      </div>
      <div className={styles.story} aria-hidden="true">
        <div className={styles.details}>
          <Lines widths={["64px", "120px", "52px", "142px"]} />
        </div>
        <div className={styles.prose}>
          <h2>
            <Bar width="58%" />
          </h2>
          <p>
            <Lines widths={["98%", "94%", "99%", "91%", "62%"]} />
          </p>
          <p>
            <Lines widths={["95%", "99%", "93%", "48%"]} />
          </p>
        </div>
      </div>
    </div>
  );
}
