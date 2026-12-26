import styles from "@/components/writing/reader.module.css";

export default function LoadingCaseStudy() {
  return (
    <div className={styles.reader} role="status">
      Loading case study…
    </div>
  );
}
