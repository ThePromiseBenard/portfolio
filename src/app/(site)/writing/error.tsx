"use client";

import styles from "@/components/writing/writing.module.css";

export default function WritingError({ retry }: { retry: () => void }) {
  return (
    <div className={styles.notice} role="alert">
      <h2>Writing is temporarily unavailable.</h2>
      <button type="button" className={styles.link} onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}
