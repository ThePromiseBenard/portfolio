import styles from "@/components/writing/reader.module.css";

export default function LoadingEssay() {
  return (
    <div className={styles.reader} role="status">
      Loading essay…
    </div>
  );
}
