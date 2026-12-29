import Image from "next/image";
import Link from "next/link";
import { profile } from "@/content/profile";
import teacher from "./teacher.webp";
import { LocalTime } from "./local-time";
import { Wave } from "./wave";
import styles from "./portrait.module.css";

export function Portrait() {
  return (
    <div className={styles.hero}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>{profile.title}</p>
        <h1 className={styles.name}>
          {profile.givenNames} <em>{profile.surname}</em>
        </h1>
        <p className={styles.bio}>{profile.bio}</p>
        <div className={styles.actions}>
          <Link href="/work" className={styles.primary}>
            Explore my work
          </Link>
          <a href={`mailto:${profile.email}`} className={styles.contact}>
            Get in touch
          </a>
        </div>
      </div>
      <figure className={styles.portrait}>
        <div className={styles.frame}>
          <Wave />
          <Image
            src={teacher}
            alt="Promise smiling, wearing glasses and a black shirt."
            sizes="(max-width: 680px) min(76vw, 320px), (max-width: 1100px) 36vw, 384px"
            loading="eager"
            fetchPriority="high"
          />
        </div>
        <figcaption className={styles.caption}>
          {profile.location}
          <LocalTime />
        </figcaption>
      </figure>
    </div>
  );
}
