"use client";

import { Tabs } from "@base-ui/react/tabs";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { portraits, profile, type PortraitId } from "@/content/profile";
import engineer from "./engineer.webp";
import teacher from "./teacher.webp";
import offDuty from "./off-duty.webp";
import { Wave } from "./wave";
import styles from "./portrait.module.css";

const photos = { engineer, teacher, "off-duty": offDuty } satisfies Record<
  PortraitId,
  typeof engineer
>;

export function Portrait({ children }: { children: ReactNode }) {
  const [pose, setPose] = useState(0);

  return (
    <Tabs.Root
      className={styles.hero}
      value={pose}
      onValueChange={(value) => {
        if (typeof value === "number") setPose(value);
      }}
    >
      <div className={styles.heading}>{children}</div>
      <div className={styles.portrait}>
        <div className={styles.sitting}>
          <Wave pose={pose} />
          <button
            type="button"
            className={styles.frame}
            aria-label="Show next portrait"
            aria-describedby="portrait-description"
            onClick={() => setPose((pose + 1) % portraits.length)}
          >
            {portraits.map(({ id, alt }, index) => (
              <Image
                key={id}
                src={photos[id]}
                alt={alt}
                id={pose === index ? "portrait-description" : undefined}
                aria-hidden={pose !== index}
                sizes="(max-width: 680px) 55vw, (max-width: 1100px) 29vw, 298px"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "low"}
                className={id === "off-duty" ? styles.leisure : undefined}
              />
            ))}
          </button>
        </div>
        <Tabs.List
          className={styles.selector}
          aria-label="Three sides of Promise"
          activateOnFocus
        >
          {portraits.map(({ id, label }, index) => (
            <Tabs.Tab key={id} value={index} className={styles.tab}>
              {label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </div>
      <div className={styles.panels} aria-live="polite">
        {portraits.map(({ id, bio, action, href }, index) => (
          <Tabs.Panel
            key={id}
            value={index}
            keepMounted
            className={styles.panel}
            tabIndex={-1}
          >
            <p>{bio}</p>
            <div className={styles.actions}>
              <Link href={href} className={styles.primary}>
                {action}
              </Link>
              <a href={`mailto:${profile.email}`} className={styles.contact}>
                Get in touch
              </a>
            </div>
          </Tabs.Panel>
        ))}
      </div>
    </Tabs.Root>
  );
}
