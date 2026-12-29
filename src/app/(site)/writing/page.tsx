import { pages } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { reportFailure } from "@/lib/monitoring";
import { Suspense } from "react";
import { Opening } from "@/components/portfolio/opening";
import shared from "@/components/portfolio/sections.module.css";
import { ArchiveSkeleton } from "@/components/writing/archive-skeleton";
import { EssayList } from "@/components/writing/essay-list";
import styles from "@/components/writing/writing.module.css";
import { profile } from "@/content/profile";
import { getArchive } from "@/sanity/published";

export const metadata = pageMetadata("/writing");

type Props = Pick<PageProps<"/writing">, "searchParams">;

export default function Writing({ searchParams }: Props) {
  return (
    <>
      <Opening section="writing" label={profile.writingLabel} title={<em>Writing.</em>}>
        {pages["/writing"].description}
      </Opening>
      <Suspense fallback={<ArchiveSkeleton />}>
        <Archive searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Archive({ searchParams }: Props) {
  const articles = await getArchive().catch((error) => {
    reportFailure("/writing", "sanity", error);
    return null;
  });
  if (!articles) {
    const { category, page: requested } = await searchParams;
    return (
      <section className={styles.notice} role="alert">
        <h2>Essays are temporarily unavailable.</h2>
        <form action="/writing" method="get">
          {typeof category === "string" && (
            <input type="hidden" name="category" value={category} />
          )}
          {typeof requested === "string" && (
            <input type="hidden" name="page" value={requested} />
          )}
          <button type="submit" className={shared.link}>
            Try again
          </button>
        </form>
      </section>
    );
  }
  if (!articles.length) {
    return (
      <section className={styles.notice}>
        <h2>No essays published yet.</h2>
        <p>
          In the meantime, you can{" "}
          <a href={profile.youtube}>watch my web development lessons on YouTube</a>.
        </p>
      </section>
    );
  }
  return <EssayList articles={articles} />;
}
