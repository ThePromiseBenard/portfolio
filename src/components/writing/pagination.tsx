"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { pageSlots } from "@/lib/pagination";
import styles from "./writing.module.css";

type Props = { page: number; total: number; category?: string };

export function Pagination({ page, total, category }: Props) {
  const turned = useRef(false);
  useEffect(() => {
    // Next.js scrolls to the list but leaves focus on the old link.
    if (turned.current) document.getElementById("essays")?.focus({ preventScroll: true });
    turned.current = false;
  }, [page]);
  if (total < 2) return null;
  const href = (number: number) => ({
    pathname: "/writing" as const,
    query: { ...(category && { category }), ...(number > 1 && { page: number }) },
    // Start at the list instead of repeating the page introduction.
    hash: "essays",
  });
  return (
    <nav
      className={styles.pages}
      aria-label="Pages of essays"
      onClick={(event) => {
        // A modified click opens another tab and leaves this page as it is.
        const { metaKey, ctrlKey, shiftKey, altKey } = event;
        turned.current = !(metaKey || ctrlKey || shiftKey || altKey);
      }}
    >
      {page > 1 && (
        <Link href={href(page - 1)} rel="prev">
          Newer
        </Link>
      )}
      <ol>
        {pageSlots(page, total).map((slot, index) => (
          <li key={index}>
            {slot === "gap" ? (
              <span aria-hidden="true">…</span>
            ) : (
              <Link
                href={href(slot)}
                aria-label={`Page ${slot}`}
                aria-current={slot === page ? "page" : undefined}
              >
                {slot}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <p>
        Page {page} of {total}
      </p>
      {page < total && (
        <Link href={href(page + 1)} rel="next">
          Older
        </Link>
      )}
    </nav>
  );
}
