import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { fontVariables } from "../fonts";
import "../globals.css";
import { Navigation } from "./navigation";
import styles from "./site.module.css";

export const metadata: Metadata = {
  title: {
    default: `${profile.name} · ${profile.title}`,
    template: `%s · ${profile.name}`,
  },
  description:
    "Promise Benard is a software engineer in Nigeria who builds interfaces and APIs and teaches web development.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-portrait="" className={fontVariables}>
      <body>
        <div className={styles.wrapper}>
          <a href="#main" className={styles.skip}>
            Skip to content
          </a>
          <header className={styles.bar}>
            <Link href="/" aria-label={`${profile.name}, home`} className={styles.monogram}>
              pb
            </Link>
            <Navigation />
            <input
              type="checkbox"
              role="switch"
              id="light-mode"
              aria-label="Light mode"
              className={styles.appearance}
            />
          </header>
          <main id="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
