"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense } from "react";
import styles from "./site.module.css";

export function Navigation() {
  return (
    <Suspense fallback={<Links />}>
      <ActiveLinks />
    </Suspense>
  );
}

function ActiveLinks() {
  return <Links segment={useSelectedLayoutSegment()} />;
}

function Links({ segment }: { segment?: string | null }) {
  return (
    <nav className={styles.links} aria-label="Main">
      <Link href="/" aria-current={segment === null ? "page" : undefined}>
        Home
      </Link>
      <Link href="/writing" aria-current={segment === "writing" ? "location" : undefined}>
        Writing
      </Link>
    </nav>
  );
}
