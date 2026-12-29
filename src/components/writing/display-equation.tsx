"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import styles from "./reader.module.css";

// Keep typesetting on the server. Only overflowing formulas need a tab stop.
export function DisplayEquation({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  const hint = useId();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const node = area.current;
    if (!node) return;
    const observer = new ResizeObserver(() =>
      setWide(node.scrollWidth > node.clientWidth + 1),
    );
    observer.observe(node);
    const content = node.firstElementChild;
    if (content) observer.observe(content);
    return () => observer.disconnect();
  }, []);
  return (
    <div className={styles.equationBlock}>
      <div
        ref={area}
        className={styles.equation}
        tabIndex={wide ? 0 : undefined}
        role={wide ? "region" : undefined}
        aria-label={wide ? "Equation" : undefined}
        aria-describedby={wide ? hint : undefined}
      >
        <div>{children}</div>
      </div>
      {wide && (
        <p className={styles.scrollHint} id={hint}>
          Scroll sideways to read the full equation.
        </p>
      )}
    </div>
  );
}
