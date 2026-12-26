import Link from "next/link";
import shared from "@/components/portfolio/sections.module.css";
import styles from "@/components/writing/writing.module.css";

export default function EssayNotFound() {
  return (
    <div className={styles.notice}>
      <p className={shared.label}>404</p>
      <h1>Essay not found.</h1>
      <Link href="/writing" className={shared.link}>
        All writing
      </Link>
    </div>
  );
}
