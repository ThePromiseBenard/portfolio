import { trace } from "./harmonic";
import styles from "./portrait.module.css";

export function Wave() {
  return (
    <svg
      aria-hidden="true"
      className={styles.wave}
      viewBox="0 0 660 320"
      stroke="currentColor"
      fill="none"
      strokeWidth="0.95"
    >
      {Array.from({ length: 21 }, (_, index) => (
        <polyline key={index} points={trace((index - 10) / 10)} />
      ))}
    </svg>
  );
}
