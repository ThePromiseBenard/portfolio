import Link from "next/link";
import styles from "@/components/writing/writing.module.css";

export default function EssayNotFound() {
  return (
    <div className={styles.notice}>
      <p className={styles.label}>404</p>
      <h1>Essay not found.</h1>
      <Link href="/writing" className={styles.link}>
        All writing
      </Link>
    </div>
  );
}
