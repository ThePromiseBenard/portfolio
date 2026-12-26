import { Suspense } from "react";
import { Portrait } from "@/components/portrait/portrait";
import { SelectedWork } from "@/components/portfolio/sections";
import { RecentWriting } from "@/components/writing/recent";
import { StructuredData } from "@/components/portfolio/structured-data";
import { pageMetadata, person } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { profile } from "@/content/profile";
import styles from "./site.module.css";

export const metadata = pageMetadata("/");

export default function Home() {
  return (
    <>
      <StructuredData
        data={{ "@type": "WebSite", url: siteUrl("/"), name: profile.name, author: person }}
      />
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
