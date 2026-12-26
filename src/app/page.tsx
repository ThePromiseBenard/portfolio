import Link from "next/link";
import { Portrait } from "@/components/portrait/portrait";
import { profile } from "@/content/profile";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.wrapper}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.bar}>
        <Link href="/" aria-label={`${profile.name}, home`} className={styles.monogram}>
          pb
        </Link>
        <input
          type="checkbox"
          role="switch"
          id="light-mode"
          aria-label="Light mode"
          className={styles.appearance}
        />
      </header>
      <main id="main">
        <Portrait>
          <p className={styles.eyebrow}>
            {profile.title} <span>in</span> {profile.location}
          </p>
          <h1 className={styles.name}>
            Promise <em>Benard</em>
          </h1>
        </Portrait>
      </main>
    </div>
  );
}
