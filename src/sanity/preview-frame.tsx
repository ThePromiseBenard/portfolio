"use client";

import { useState, type ReactNode } from "react";
import styles from "./preview.module.css";

export type Version = "Draft" | "Published" | "History";

export function PreviewFrame({
  version,
  label,
  children,
}: {
  version: Version;
  label: string;
  children: ReactNode;
}) {
  const [light, setLight] = useState(false);
  const [phone, setPhone] = useState(false);

  return (
    <div className={styles.pane}>
      <div className={styles.bar} role="group" aria-label="Preview settings">
        <span>{version} preview</span>
        <button type="button" aria-pressed={phone} onClick={() => setPhone(!phone)}>
          Phone width
        </button>
        <button type="button" aria-pressed={light} onClick={() => setLight(!light)}>
          Light mode
        </button>
      </div>
      <section className={styles.scroll} tabIndex={0} aria-label={label}>
        <div
          className={styles.page}
          data-portrait={light ? "light" : "dark"}
          data-phone={phone}
        >
          {children}
        </div>
      </section>
    </div>
  );
}
