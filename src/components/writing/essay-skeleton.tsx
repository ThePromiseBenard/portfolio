"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import shared from "@/components/portfolio/sections.module.css";
import { Bar, Lines, LoadingStatus } from "@/components/skeleton";
import { profile } from "@/content/profile";
import { categoryName } from "@/sanity/categories";
import { aspectRatio } from "./aspect-ratio";
import { PublicationDate } from "./date";
import { useOpenedEssay } from "./essay-link";
import styles from "./reader.module.css";

// Follows the reader's markup so the essay replaces it without moving anything.
export function EssaySkeleton() {
  const essay = useOpenedEssay();
  const ratio = essay?.cover && aspectRatio(essay.cover);
  const category = categoryName(essay?.category);
  return (
    <div className={styles.viewport}>
      <div className={styles.reader} aria-busy="true">
        <LoadingStatus>Loading essay…</LoadingStatus>
        <header>
          <div className={styles.tools}>
            <Link href="/writing" className={shared.link}>
              All writing
            </Link>
            <span className={styles.sharing}>
              <Bar width="62px" />
              <Bar width="36px" />
            </span>
          </div>
          <h1>{essay?.title ?? <Lines widths={["92%", "58%"]} />}</h1>
          <div className={styles.byline}>
            <span>
              <Link href="/">{profile.alias}</Link>
              {essay && category ? (
                <Link href={{ pathname: "/writing", query: { category: essay.category } }}>
                  {category}
                </Link>
              ) : (
                !essay && <Bar width="80px" />
              )}
            </span>
            <span>
              {essay ? <PublicationDate value={essay.publishedAt} /> : <Bar width="118px" />}
              <Bar width="66px" />
            </span>
          </div>
        </header>
        {ratio && (
          <figure className={styles.image}>
            <div
              data-block
              className={styles.enlarge}
              style={{ "--ratio": ratio, aspectRatio: ratio } as CSSProperties}
            />
          </figure>
        )}
        <div className={styles.reading} aria-hidden="true">
          {(essay?.headings ?? 0) >= 3 && (
            <div className={styles.contents} inert>
              <div>
                <p>On this page</p>
                <button type="button" aria-expanded="false">
                  On this page <span>+</span>
                </button>
                <ol>
                  {Array.from({ length: essay!.headings }, (_, index) => (
                    <li key={index}>
                      <a>
                        <Bar width={index % 2 ? "54%" : "72%"} />
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
          <div className={styles.body}>
            <p>
              <Lines widths={["98%", "94%", "99%", "92%", "61%"]} wide={3} />
            </p>
            <p>
              <Lines widths={["96%", "99%", "93%", "97%", "95%", "42%"]} wide={4} />
            </p>
            <h2>
              <Bar width="46%" />
            </h2>
            <p>
              <Lines widths={["97%", "93%", "99%", "95%", "70%"]} wide={4} />
            </p>
            <p>
              <Lines widths={["94%", "98%", "91%", "55%"]} wide={3} />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
