"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./reader.module.css";

export type Section = { id: string; title: string; nested: boolean };

export function Contents({ sections, preview }: { sections: Section[]; preview?: boolean }) {
  const nav = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const article = nav.current?.closest("article");
    if (!article || preview) return;
    const headings = Array.from(article.querySelectorAll<HTMLElement>("h2[id], h3[id]"));
    let frame = 0;
    function update() {
      frame = 0;
      const active = headings.findLast(
        (heading) => heading.getBoundingClientRect().top <= window.innerHeight * 0.24,
      );
      setCurrent(active?.id ?? "");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [preview, sections]);

  // A long list scrolls on its own. Keep the current section visible without moving the page.
  useEffect(() => {
    const list = nav.current?.firstElementChild;
    const link = list?.querySelector("[aria-current]");
    if (!list || !link || list.scrollHeight <= list.clientHeight) return;
    const margin = 56;
    const area = list.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    const above = item.top - area.top - margin;
    const below = item.bottom - area.bottom + margin;
    if (above < 0) list.scrollBy(0, above);
    else if (below > 0) list.scrollBy(0, below);
  }, [current]);

  return (
    <nav ref={nav} className={styles.contents} aria-label="On this page">
      <div>
        <p>On this page</p>
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          On this page <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
        <ol>
          {sections.map(({ id, title, nested }) => (
            <li key={id} data-nested={nested}>
              <a
                href={`#${id}`}
                aria-current={current === id ? "location" : undefined}
                onClick={
                  preview
                    ? (event) => {
                        // Stay in this preview when Studio has multiple panes open.
                        event.preventDefault();
                        const target = nav.current
                          ?.closest("article")
                          ?.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
                        target?.focus({ preventScroll: true });
                        target?.scrollIntoView({ block: "start" });
                      }
                    : undefined
                }
              >
                {title}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
