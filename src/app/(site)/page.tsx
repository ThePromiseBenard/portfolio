import { Suspense } from "react";
import { Portrait } from "@/components/portrait/portrait";
import { SelectedWork } from "@/components/portfolio/sections";
import { RecentWriting } from "@/components/writing/recent";
import { profile } from "@/content/profile";
import styles from "./site.module.css";

export default function Home() {
  return (
    <>
      <Portrait>
        <p className={styles.eyebrow}>
          {profile.title} <span>in</span> {profile.location}
        </p>
        <h1 className={styles.name}>
          Promise <em>Benard</em>
        </h1>
      </Portrait>
      <SelectedWork />
      <Suspense fallback={null}>
        <RecentWriting />
      </Suspense>
    </>
  );
}
