"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { pageSlots } from "@/lib/pagination";
import styles from "./writing.module.css";

// The browser already has every summary, so changing topic or page never waits for the
// server. The links stay real for new tabs, sharing and readers without JavaScript.
export function showInPlace(event: MouseEvent<HTMLAnchorElement>) {
  const { metaKey, ctrlKey, shiftKey, altKey, currentTarget } = event;
  if (metaKey || ctrlKey || shiftKey || altKey) return false;
  event.preventDefault();
  if (currentTarget.href !== window.location.href)
    window.history.pushState(null, "", currentTarget.href);
  return true;
}

type Props = { page: number; total: number; category?: string };

export function Pagination({ page, total, category }: Props) {
  const turned = useRef(false);
  useLayoutEffect(() => {
    const list = turned.current && document.getElementById("essays");
    turned.current = false;
    if (!list) return;
    list.scrollIntoView({ behavior: "instant" });
    list.focus({ preventScroll: true });
  }, [page]);
  function turn(event: MouseEvent<HTMLAnchorElement>) {
    turned.current = showInPlace(event);
  }
  if (total < 2) return null;
  const href = (number: number) => ({
    pathname: "/writing" as const,
    query: { ...(category && { category }), ...(number > 1 && { page: number }) },
    // Start at the list instead of repeating the page introduction.
    hash: "essays",
  });
  return (
    <nav className={styles.pages} aria-label="Pages of essays">
      {page > 1 && (
        <Link href={href(page - 1)} prefetch={false} onClick={turn} rel="prev">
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
                prefetch={false}
                onClick={turn}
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
        <Link href={href(page + 1)} prefetch={false} onClick={turn} rel="next">
          Older
        </Link>
      )}
    </nav>
  );
}
