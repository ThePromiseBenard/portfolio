"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./about.module.css";

type Props = { years: { year: string; title: string }[]; children: ReactNode };

export function Timeline({ years, children }: Props) {
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<number>();
  const timeline = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!timeline.current) return;
    const events = Array.from(timeline.current.children);
    // Follow the first milestone below the anchor offset, even during a fast jump.
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        const index = events.findIndex((event) => visible.has(event));
        if (index < 0) return;
        setActive(index);
        events.forEach((event, i) => event.toggleAttribute("data-active", i === index));
      },
      { rootMargin: "-124px 0px 0px" },
    );
    for (const event of events) observer.observe(event);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <nav aria-label="Jump to a year" className={styles.scale}>
        {years.map(({ year, title }, index) => (
          <a
            key={year}
            href={`#year-${year}`}
            aria-label={`${year}. ${title}`}
            aria-current={active === index ? "location" : undefined}
            onMouseEnter={() => setPreview(index)}
            onMouseLeave={() => setPreview(undefined)}
            onFocus={() => setPreview(index)}
            onBlur={() => setPreview(undefined)}
            onClick={() => setPreview(undefined)}
          >
            {year}
          </a>
        ))}
      </nav>
      <p className={styles.caption}>
        <em>{years[preview ?? active]?.title}</em>
      </p>
      <div ref={timeline} className={styles.timeline}>
        {children}
      </div>
    </>
  );
}
