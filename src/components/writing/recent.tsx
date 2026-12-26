import Link from "next/link";
import { connection } from "next/server";
import { categoryName } from "@/sanity/categories";
import { getRecentArticles } from "@/sanity/published";
import styles from "./writing.module.css";

export async function RecentWriting() {
  await connection();
  // The introduction is still usable if the writing service is offline.
  const articles = await getRecentArticles().catch(() => []);
  if (!articles.length) return null;

  return (
    <section className={styles.recent} aria-labelledby="recent-title">
      <div>
        <h2 id="recent-title">Writing</h2>
        <Link href="/writing" className={styles.link}>
          All essays
        </Link>
      </div>
      <ul>
        {articles.map((article) => (
          <li key={article._id}>
            <Link href={`/writing/${article.slug}`}>
              <span className={styles.label}>{categoryName(article.category)}</span>
              <span>{article.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
